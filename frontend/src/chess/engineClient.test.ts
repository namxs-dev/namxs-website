import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EngineClient } from './engineClient';
import { START_FEN } from './protocol';
import type { EngineReply, EngineRequest, Position, SearchLine } from './protocol';

/** Stands in for the module worker: it records what it is sent and answers when told to. */
class FakeWorker {
  static all: FakeWorker[] = [];
  sent: EngineRequest[] = [];
  terminated = false;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onerror: ((event: { message: string; preventDefault: () => void }) => void) | null = null;

  constructor() {
    FakeWorker.all.push(this);
  }
  postMessage(request: EngineRequest) {
    this.sent.push(request);
  }
  addEventListener() {}
  terminate() {
    this.terminated = true;
  }
  /** Answers the latest request of `type`. */
  reply(type: EngineRequest['type'], reply: EngineReply) {
    const request = this.sent.findLast((r) => r.type === type);
    if (!request) throw new Error(`No ${type} request`);
    this.onmessage?.({ data: { requestId: request.requestId, ...reply } });
  }
}

const position: Position = { fen: START_FEN, legalMoves: ['e2e4'], status: 'ongoing', inCheck: false };
const line: SearchLine = {
  depth: 3,
  bestMove: 'e2e4',
  pv: ['e2e4'],
  score: { kind: 'centipawns', whiteCentipawns: 20 },
  nodes: 100,
  elapsedMs: 5,
  nodesPerSecond: 20_000,
};
const FEN = '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1';

const latest = () => FakeWorker.all[FakeWorker.all.length - 1]!;

/** A ready client holding a game that differs from the start position. */
async function started() {
  const client = new EngineClient({ graceMs: 100 });
  const ready = client.init();
  latest().reply('init', { type: 'ready' });
  await ready;
  const set = client.setPosition(FEN, ['e2e4']);
  latest().reply('setPosition', { type: 'position', position });
  await set;
  return client;
}

beforeEach(() => {
  FakeWorker.all = [];
  vi.stubGlobal('Worker', FakeWorker);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('EngineClient', () => {
  it('cancels a search and replaces the worker for a new game', async () => {
    const client = await started();
    const search = expect(client.search({ depth: 5, timeMs: 1000 })).rejects.toMatchObject({ code: 'cancelled' });
    const busy = latest();
    const next = client.newGame();
    await search;
    expect(busy.terminated).toBe(true);
    expect(FakeWorker.all).toHaveLength(2);
    latest().reply('init', { type: 'ready' });
    latest().reply('setPosition', { type: 'position', position });
    latest().reply('newGame', { type: 'position', position });
    await expect(next).resolves.toEqual(position);
  });

  it('returns the last completed depth of an overrunning search and restores the game', async () => {
    const client = await started();
    const search = client.search({ depth: 20, timeMs: 1000 });
    const busy = latest();
    busy.reply('search', { type: 'searchProgress', line });
    await vi.advanceTimersByTimeAsync(1100);
    await expect(search).resolves.toEqual({ ...line, partial: true });
    expect(busy.terminated).toBe(true);
    expect(latest()).not.toBe(busy);
    expect(latest().sent.map((r) => r.type)).toEqual(['init', 'setPosition']);
    expect(latest().sent[1]).toMatchObject({ fen: FEN, moves: ['e2e4'] });
  });

  it('fails on a fatal error, and init() restores the game', async () => {
    const client = await started();
    const search = expect(client.search({ depth: 5, timeMs: 1000 })).rejects.toMatchObject({ code: 'engine-fault' });
    latest().reply('search', { type: 'error', code: 'engine-fault', message: 'trap', fatal: true });
    await search;
    expect(client.getState().status).toBe('failed');

    const again = client.init();
    expect(latest().sent[1]).toMatchObject({ type: 'setPosition', fen: FEN, moves: ['e2e4'] });
    latest().reply('init', { type: 'ready' });
    latest().reply('setPosition', { type: 'position', position });
    await again;
    expect(client.getState().status).toBe('ready');
  });

  it('is unavailable after a failed load, and init() can retry', async () => {
    const client = new EngineClient();
    const first = expect(client.init()).rejects.toMatchObject({ code: 'load-failed' });
    latest().reply('init', { type: 'error', code: 'load-failed', message: 'no wasm', fatal: true });
    await first;
    expect(client.getState().status).toBe('unavailable');

    const again = client.init();
    expect(FakeWorker.all).toHaveLength(2);
    latest().reply('init', { type: 'ready' });
    await again;
    expect(client.getState().status).toBe('ready');
  });

  it('rejects the load and stays idle when disposed while loading', async () => {
    const client = new EngineClient();
    const load = expect(client.init()).rejects.toMatchObject({ code: 'cancelled' });
    client.dispose();
    await load;
    expect(latest().terminated).toBe(true);
    await vi.runAllTimersAsync();
    expect(client.getState().status).toBe('idle');
  });

  it('ignores messages from a replaced worker', async () => {
    const client = await started();
    const search = expect(client.search({ depth: 5, timeMs: 1000 })).rejects.toMatchObject({ code: 'cancelled' });
    const old = latest();
    client.cancel();
    await search;
    old.reply('search', { type: 'searchResult', line });
    old.onmessage?.({ data: 'junk' });
    old.onerror?.({ message: 'late', preventDefault: () => {} });
    expect(client.getState().status).toBe('ready');
    expect(latest().terminated).toBe(false);
  });
});
