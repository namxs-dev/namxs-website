import { describe, expect, it } from 'vitest';
import { ChessError } from '../backend';
import type { SearchOptions, SearchResult } from '../backend';
import { BENCH_TIME_CAP_MS } from '../bench';
import type { BenchPosition } from '../bench';
import { START_FEN } from '../protocol';
import type { Position } from '../protocol';
import { runBench } from './useBenchmark';

const POSITIONS: BenchPosition[] = [
  { name: 'A', fen: START_FEN, depth: 6 },
  { name: 'B', fen: '8/5pk1/6p1/3R4/7P/5PK1/r5P1/8 w - - 0 40', depth: 9 },
];

const position = (fen: string): Position => ({ fen, legalMoves: [], status: 'ongoing', inCheck: false });

/** Records calls in order; each search answers with `reply(options)`. */
function fakeBackend(reply: (options: SearchOptions) => Promise<SearchResult>) {
  const calls: string[] = [];
  let searching = 0;
  return {
    calls,
    newGame: async () => {
      calls.push('newGame');
      return position(START_FEN);
    },
    setPosition: async (fen: string) => {
      calls.push(`setPosition ${fen}`);
      return position(fen);
    },
    search: async (options: SearchOptions) => {
      expect(searching).toBe(0); // Sequential, never two at once
      searching++;
      calls.push(`search ${options.depth} ${options.timeMs}`);
      try {
        return await reply(options);
      } finally {
        searching--;
      }
    },
  };
}

const line = (depth: number, partial = false): SearchResult => ({
  depth, bestMove: 'e2e4', pv: ['e2e4'], score: { kind: 'centipawns', whiteCentipawns: 0 }, nodes: depth * 1000, elapsedMs: depth * 10, nodesPerSecond: 100_000, partial,
});

describe('runBench', () => {
  it('searches each position from a fresh game, in order, with the time cap', async () => {
    const backend = fakeBackend(async ({ depth }) => line(depth));
    const started: number[] = [];
    const { rows, failure } = await runBench(backend, POSITIONS, (i) => started.push(i));
    expect(started).toEqual([0, 1]);
    expect(backend.calls).toEqual([
      'newGame', `setPosition ${START_FEN}`, `search 6 ${BENCH_TIME_CAP_MS}`,
      'newGame', `setPosition ${POSITIONS[1].fen}`, `search 9 ${BENCH_TIME_CAP_MS}`,
    ]);
    expect(rows.map((r) => [r.name, r.depth, r.nodes, r.elapsedMs, r.stoppedEarly])).toEqual([
      ['A', 6, 6000, 60, false],
      ['B', 9, 9000, 90, false],
    ]);
    expect(failure).toBeNull();
  });

  it('marks a search that ended below its depth', async () => {
    const backend = fakeBackend(async ({ depth }) => (depth === 9 ? line(7, true) : line(depth)));
    const { rows } = await runBench(backend, POSITIONS, () => {});
    expect(rows.map((r) => r.stoppedEarly)).toEqual([false, true]);
    expect(rows[1].depth).toBe(7);
  });

  it('keeps the completed rows and stops at the first failure', async () => {
    const backend = fakeBackend(async ({ depth }) => {
      if (depth === 9) throw new ChessError('engine-fault', 'The engine worker failed');
      return line(depth);
    });
    const { rows, failure } = await runBench(backend, [...POSITIONS, POSITIONS[0]], () => {});
    expect(rows.map((r) => r.name)).toEqual(['A']);
    expect(failure).toEqual({ index: 1, message: 'The engine worker failed' });
    expect(backend.calls).toHaveLength(6); // Nothing after the failed search
  });
});
