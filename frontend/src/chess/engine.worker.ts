import createChessEngine from './engine/chess-engine.js';
import type { ChessEngineModule, ChessStatus, Pointer } from './engine/chess-engine.js';
import wasmUrl from './engine/chess-engine.wasm?url';
import { ChessError } from './backend';
import { isInsufficientMaterial } from './material';
import { parsePv, parseRequest, START_FEN } from './protocol';
import type {
  ChessErrorCode,
  EngineCommand,
  EngineReply,
  EngineResponse,
  GameStatus,
  Position,
  SearchLine,
} from './protocol';

const API_VERSION = 2; // 2: the search callback reports the principal variation
const TABLE_MB = 16;

const STATUS_NAMES: Record<ChessStatus, GameStatus> = {
  0: 'ongoing',
  1: 'checkmate',
  2: 'stalemate',
  3: 'draw-repetition',
  4: 'draw-fifty-moves',
};

// Failures that leave the engine intact; everything else means it cannot be trusted
const RECOVERABLE: Partial<Record<number, ChessErrorCode>> = {
  [-3]: 'invalid-fen',
  [-4]: 'illegal-move',
  [-7]: 'game-over',
};

interface Engine {
  module: ChessEngineModule;
  handle: Pointer;
}

let engine: Engine | null = null;
let game = { fen: START_FEN, moves: [] as string[] };

function check(result: number, context: string): void {
  if (result >= 0) return;
  const code = RECOVERABLE[result] ?? 'engine-fault';
  throw new ChessError(code, `${context} (engine code ${result})`);
}

async function load(): Promise<void> {
  if (engine) return;
  let module: ChessEngineModule;
  try {
    module = await createChessEngine({ locateFile: () => wasmUrl });
  } catch (cause) {
    throw new ChessError('load-failed', `The engine could not be loaded: ${String(cause)}`);
  }
  const version = module._chess_api_version();
  if (version !== API_VERSION) {
    throw new ChessError('api-version', `Expected engine API ${API_VERSION}, got ${version}`);
  }
  const handle = module._chess_create(TABLE_MB);
  if (handle === 0) throw new ChessError('load-failed', 'Not enough memory for the engine');
  engine = { module, handle };
}

function unload(): void {
  const current = engine;
  engine = null;
  try {
    current?.module._chess_destroy(current.handle);
  } catch {
    // The module has aborted; its memory goes with the worker
  }
}

function call({ module, handle }: Engine, name: string, argument: string): void {
  const result = module.ccall(name, 'number', ['number', 'string'], [handle, argument]);
  check(result, `"${argument}" was rejected`);
}

function isChessStatus(value: number): value is ChessStatus {
  return value in STATUS_NAMES;
}

function readPosition({ module, handle }: Engine): Position {
  const status = module._chess_status(handle);
  const inCheck = module._chess_in_check(handle);
  if (!isChessStatus(status) || inCheck < 0) throw new ChessError('engine-fault', 'Position unreadable');
  const fen = module.UTF8ToString(module._chess_fen(handle));
  const name = STATUS_NAMES[status];
  return {
    fen,
    legalMoves: module.UTF8ToString(module._chess_legal_moves(handle)).split(' ').filter(Boolean),
    status: name === 'ongoing' && isInsufficientMaterial(fen) ? 'draw-insufficient-material' : name,
    inCheck: inCheck === 1,
  };
}

function setUp(target: Engine, fen: string, moves: string[]): void {
  call(target, 'chess_set_fen', fen);
  for (const move of moves) call(target, 'chess_apply_move', move);
}

function search(
  { module, handle }: Engine,
  depth: number,
  timeMs: number,
  onLine: (line: SearchLine) => void,
): SearchLine {
  // The engine scores for the side to move. This is the only place that is converted
  const blackToMove = module.UTF8ToString(module._chess_fen(handle)).split(' ')[1] === 'b';
  const toWhite = (value: number) => (blackToMove && value !== 0 ? -value : value);

  let last: SearchLine | null = null;
  let failure: unknown = null;

  // An exception escaping into WebAssembly would leave the handle busy for good
  const callback = module.addFunction((_user, reached, cp, mate, nodes, elapsedMs, best, pv) => {
    if (failure !== null) return;
    try {
      const bestMove = module.UTF8ToString(best);
      last = {
        depth: reached,
        bestMove,
        pv: parsePv(module.UTF8ToString(pv), bestMove),
        score:
          mate !== 0
            ? { kind: 'mate', whiteMateIn: toWhite(mate) }
            : { kind: 'centipawns', whiteCentipawns: toWhite(cp) },
        nodes,
        elapsedMs,
        nodesPerSecond: elapsedMs >= 1 ? Math.round((nodes / elapsedMs) * 1000) : null,
      };
      onLine(last);
    } catch (cause) {
      failure = cause ?? new Error('Unknown error');
    }
  }, 'viiiiddii');

  try {
    check(module._chess_search(handle, depth, timeMs, callback, 0), 'Search failed');
  } finally {
    module.removeFunction(callback);
  }
  if (failure !== null) throw new ChessError('engine-fault', `Reporting failed: ${String(failure)}`);
  if (last === null) throw new ChessError('engine-fault', 'The search returned nothing');
  return last;
}

async function execute(
  command: EngineCommand,
  progress: (line: SearchLine) => void,
): Promise<EngineReply> {
  if (command.type === 'init') {
    await load();
    return { type: 'ready' };
  }
  if (!engine) throw new ChessError('not-ready', 'The engine is not initialised');

  switch (command.type) {
    case 'newGame':
      check(engine.module._chess_new_game(engine.handle), 'New game failed');
      game = { fen: START_FEN, moves: [] };
      break;
    case 'setPosition':
      try {
        setUp(engine, command.fen, command.moves);
      } catch (error) {
        setUp(engine, game.fen, game.moves); // All or nothing
        throw error;
      }
      game = { fen: command.fen, moves: [...command.moves] };
      break;
    case 'applyMove':
      call(engine, 'chess_apply_move', command.move);
      game.moves.push(command.move);
      break;
    case 'search':
      return { type: 'searchResult', line: search(engine, command.depth, command.timeMs, progress) };
    default:
      return command satisfies never;
  }
  return { type: 'position', position: readPosition(engine) };
}

async function handle(data: unknown): Promise<void> {
  const { requestId, command } = parseRequest(data);
  const reply = (body: EngineReply) => {
    const response: EngineResponse = { requestId, ...body };
    self.postMessage(response);
  };
  try {
    if (!command) throw new ChessError('bad-request', 'Malformed request');
    reply(await execute(command, (line) => reply({ type: 'searchProgress', line })));
  } catch (error) {
    const code = error instanceof ChessError ? error.code : 'engine-fault'; // Else a WASM trap
    const fatal = code === 'engine-fault' || code === 'load-failed' || code === 'api-version';
    if (fatal) unload();
    reply({ type: 'error', code, message: error instanceof Error ? error.message : String(error), fatal });
  }
}

// Loading is asynchronous, so requests are chained to keep them in order. A reply that
// could not be sent must not break the chain; the client notices that it is missing
let queue: Promise<void> = Promise.resolve();
self.addEventListener('message', (event: MessageEvent<unknown>) => {
  queue = queue.then(() => handle(event.data)).catch(() => {});
});
