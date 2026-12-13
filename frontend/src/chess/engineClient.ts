import { ChessError } from './backend';
import type { BackendState, ChessBackend, SearchOptions, SearchResult } from './backend';
import { isDepth, isResponse, isTimeMs, START_FEN } from './protocol';
import type { EngineCommand, EngineReply, EngineRequest, Position, SearchLine } from './protocol';

export interface EngineClientOptions {
  /** How long a search may exceed its time budget before the worker is replaced. */
  graceMs?: number;
  /** How long the worker may take to load the engine. */
  loadTimeoutMs?: number;
  /** How long any other request may take. */
  requestTimeoutMs?: number;
}

interface RequestOptions<T> {
  command: EngineCommand;
  limitMs: number; // Counted from when the worker can start on it
  accept: (reply: EngineReply) => T | null; // null: not a reply to this command
  essential?: boolean; // Without it the worker's game is not ours, so any error is fatal
  search?: { onLine: (line: SearchLine) => void; partial: () => T | null };
}

interface PendingRequest {
  limitMs: number;
  essential: boolean;
  settle: (reply: EngineReply) => boolean; // False if the reply makes no sense
  reject: (error: ChessError) => void;
  onLine: ((line: SearchLine) => void) | null; // Only a search has these two
  giveUp: (() => void) | null;
}

interface Boot {
  promise: Promise<void>;
  resolve: () => void;
  reject: (error: ChessError) => void;
}

const cancelled = () => new ChessError('cancelled', 'Superseded or cancelled');

function createBoot(): Boot {
  let resolve = () => {};
  let reject: Boot['reject'] = () => {};
  const promise = new Promise<void>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  promise.catch(() => {}); // The state reports failures even if nobody awaits init()
  return { promise, resolve, reject };
}

/**
 * Runs the WebAssembly engine in a worker. The worker is blocked while it searches, so a
 * search is aborted by replacing the worker and restoring the game in the new one.
 * Messages are only accepted from the current worker, so nothing stale can arrive.
 */
export class EngineClient implements ChessBackend {
  private readonly graceMs: number;
  private readonly loadTimeoutMs: number;
  private readonly requestTimeoutMs: number;
  private readonly listeners = new Set<() => void>();
  private readonly pending = new Map<number, PendingRequest>(); // In the order sent
  private state: BackendState = { status: 'idle' };
  private worker: Worker | null = null;
  private boot: Boot | null = null; // Set while the engine is loading
  private everReady = false;
  private notifying = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private game = { fen: START_FEN, moves: [] as string[] };
  private nextRequestId = 1;

  constructor(options: EngineClientOptions = {}) {
    this.graceMs = options.graceMs ?? 1000;
    this.loadTimeoutMs = options.loadTimeoutMs ?? 20_000;
    this.requestTimeoutMs = options.requestTimeoutMs ?? 5000;
  }

  getState = (): BackendState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  init(): Promise<void> {
    if (this.worker) return this.boot?.promise ?? Promise.resolve();
    const { promise } = (this.boot = createBoot());
    this.spawn();
    return promise;
  }

  newGame(): Promise<Position> {
    this.supersede();
    return this.requestPosition({ type: 'newGame' }, () => {
      this.game = { fen: START_FEN, moves: [] };
    });
  }

  setPosition(fen: string, moves: string[] = []): Promise<Position> {
    this.supersede();
    const played = [...moves];
    return this.requestPosition({ type: 'setPosition', fen, moves: played }, () => {
      this.game = { fen, moves: played };
    });
  }

  applyMove(move: string): Promise<Position> {
    this.cancel();
    return this.requestPosition({ type: 'applyMove', move }, () => {
      this.game.moves.push(move);
    });
  }

  search({ depth, timeMs, onProgress }: SearchOptions): Promise<SearchResult> {
    if (!isDepth(depth) || !isTimeMs(timeMs)) {
      return Promise.reject(new ChessError('bad-request', 'Invalid search depth or time'));
    }
    this.cancel();
    let last: SearchLine | null = null;
    const result = this.send<SearchResult>({
      command: { type: 'search', depth, timeMs },
      limitMs: timeMs + this.graceMs,
      accept: (reply) => (reply.type === 'searchResult' ? { ...reply.line, partial: false } : null),
      search: {
        onLine: (line) => {
          last = line;
          try {
            onProgress?.(line);
          } catch (cause) {
            reportError(cause); // The caller's bug, not the engine's
          }
        },
        partial: () => last && { ...last, partial: true },
      },
    });
    this.refresh();
    return result;
  }

  cancel(): void {
    if (this.isSearching()) this.replaceWorker();
  }

  dispose(): void {
    this.stop(cancelled());
    this.boot?.reject(cancelled());
    this.boot = null;
    this.everReady = false;
    this.game = { fen: START_FEN, moves: [] };
    this.setState({ status: 'idle' });
  }

  // --- Requests ------------------------------------------------------------------------

  private send<T>(options: RequestOptions<T>): Promise<T> {
    const { worker } = this;
    if (!worker) return Promise.reject(new ChessError('not-ready', 'Call init() first'));
    const { command, limitMs, accept, essential = false, search } = options;
    const requestId = this.nextRequestId++;

    return new Promise<T>((resolve, reject) => {
      const request: EngineRequest = { requestId, ...command };
      worker.postMessage(request);
      this.pending.set(requestId, {
        limitMs,
        essential,
        reject,
        settle: (reply) => {
          const value = accept(reply);
          if (value !== null) resolve(value);
          return value !== null;
        },
        onLine: search?.onLine ?? null,
        giveUp: search
          ? () => {
              const value = search.partial();
              if (value !== null) resolve(value);
              else reject(new ChessError('timeout', 'No depth was completed in time'));
            }
          : null,
      });
      if (this.pending.size === 1) this.startTimer();
    });
  }

  private requestPosition(command: EngineCommand, commit: () => void): Promise<Position> {
    return this.send({
      command,
      limitMs: this.requestTimeoutMs,
      accept: (reply) => {
        if (reply.type !== 'position') return null;
        commit();
        return reply.position;
      },
    });
  }

  /** Nobody hears about the old game again, but what the engine did to it still counts. */
  private supersede(): void {
    this.cancel();
    for (const request of this.pending.values()) request.reject(cancelled());
  }

  private isSearching(): boolean {
    return [...this.pending.values()].some((request) => request.onLine !== null);
  }

  private receive(data: unknown): void {
    const request = isResponse(data) ? this.pending.get(data.requestId) : undefined;
    if (!isResponse(data) || !request) {
      this.fail(unexpected());
      return;
    }
    if (data.type === 'searchProgress' && request.onLine) {
      request.onLine(data.line);
      return;
    }
    this.pending.delete(data.requestId);
    if (data.type === 'error') {
      const error = new ChessError(data.code, data.message);
      request.reject(error);
      if (data.fatal || request.essential) {
        this.fail(error);
        return;
      }
    } else if (!request.settle(data)) {
      request.reject(unexpected());
      this.fail(unexpected());
      return;
    }
    this.startTimer();
    this.refresh();
  }

  /** The worker answers in order, so only the oldest request can be running. */
  private startTimer(): void {
    clearTimeout(this.timer);
    const [oldest] = this.pending.values();
    if (!oldest) return;
    this.timer = setTimeout(() => {
      if (oldest.giveUp) {
        oldest.giveUp();
        this.replaceWorker();
      } else {
        const code = this.boot ? 'load-failed' : 'timeout';
        this.fail(new ChessError(code, 'The engine did not respond in time'));
      }
    }, oldest.limitMs);
  }

  // --- Worker lifetime -----------------------------------------------------------------

  private spawn(): void {
    this.boot ??= createBoot(); // If one is pending, callers of init() already hold it
    if (typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') {
      this.fail(new ChessError('unsupported', 'This browser lacks Worker or WebAssembly'));
      return;
    }
    let worker: Worker;
    try {
      worker = new Worker(new URL('./engine.worker.ts', import.meta.url), { type: 'module' });
    } catch (cause) {
      this.fail(new ChessError('load-failed', String(cause)));
      return;
    }
    this.worker = worker;
    worker.onmessage = (event: MessageEvent<unknown>) => {
      if (this.worker === worker) this.receive(event.data);
    };
    // Not worker.onmessageerror: Chromium lacks that property and would ignore it
    worker.addEventListener('messageerror', () => {
      if (this.worker === worker) this.fail(unexpected());
    });
    worker.onerror = (event) => {
      event.preventDefault();
      if (this.worker !== worker) return;
      const code = this.boot ? 'load-failed' : 'engine-fault';
      this.fail(new ChessError(code, event.message || 'The engine worker failed'));
    };

    const ignore = () => {}; // Both are essential, so receive() handles their failure
    this.send({
      command: { type: 'init' },
      limitMs: this.loadTimeoutMs,
      essential: true,
      accept: (reply) => {
        if (reply.type !== 'ready') return null;
        this.everReady = true;
        this.boot?.resolve();
        this.boot = null;
        return true;
      },
    }).catch(ignore);

    const { fen, moves } = this.game;
    if (fen !== START_FEN || moves.length > 0) {
      this.send({
        command: { type: 'setPosition', fen, moves: [...moves] },
        limitMs: this.requestTimeoutMs,
        essential: true,
        accept: (reply) => (reply.type === 'position' ? true : null),
      }).catch(ignore);
    }
    this.refresh();
  }

  private replaceWorker(): void {
    this.stop(cancelled());
    this.spawn();
  }

  private stop(reason: ChessError): void {
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = null;
    const requests = [...this.pending.values()];
    this.pending.clear();
    for (const request of requests) request.reject(reason);
  }

  private fail(error: ChessError): void {
    this.stop(error);
    this.boot?.reject(error);
    this.boot = null;
    this.setState({ status: this.everReady ? 'failed' : 'unavailable', error });
  }

  private refresh(): void {
    if (!this.worker) return;
    const { status } = this.state;
    // Replacing a worker takes milliseconds and requests just queue, so it is not shown
    const running = status === 'ready' || status === 'thinking';
    if (this.boot && !running) this.setState({ status: 'loading' });
    else this.setState({ status: this.isSearching() ? 'thinking' : 'ready' });
  }

  private setState(next: BackendState): void {
    if (next.status === this.state.status && !('error' in next)) return;
    this.state = next;
    // Deferred, so a listener that calls back in cannot slip a request between a
    // cancel and the request that caused it
    if (this.notifying) return;
    this.notifying = true;
    queueMicrotask(() => {
      this.notifying = false;
      for (const listener of [...this.listeners]) listener();
    });
  }
}

function unexpected(): ChessError {
  return new ChessError('engine-fault', 'Unexpected message from the engine');
}
