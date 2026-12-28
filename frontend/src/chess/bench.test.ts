import { describe, expect, it } from 'vitest';
import { BENCH_POSITIONS, BENCH_TIME_CAP_MS, benchRow, summarise } from './bench';
import type { BenchRow } from './bench';
import { isDepth, isTimeMs, START_FEN } from './protocol';
import { looksLikeFen } from './ui/fen';

const row = (nodes: number, elapsedMs: number, name = 'p'): BenchRow => ({
  name, requestedDepth: 5, depth: 5, nodes, elapsedMs, stoppedEarly: false,
});

describe('BENCH_POSITIONS', () => {
  it('is four named positions with well-formed FENs and valid depths', () => {
    expect(BENCH_POSITIONS).toHaveLength(4);
    expect(new Set(BENCH_POSITIONS.map((p) => p.name)).size).toBe(4);
    for (const { name, fen, depth } of BENCH_POSITIONS) {
      expect(name.trim(), fen).not.toBe('');
      expect(looksLikeFen(fen), name).toBe(true);
      expect(isDepth(depth), name).toBe(true);
    }
    expect(isTimeMs(BENCH_TIME_CAP_MS)).toBe(true);
  });

  it('starts from the start position and includes Kiwipete', () => {
    expect(BENCH_POSITIONS[0].fen).toBe(START_FEN);
    expect(BENCH_POSITIONS.find((p) => p.name === 'Kiwipete')?.fen)
      .toBe('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q2/PPPBBPPP/R3K2R w KQkq - 0 1');
  });
});

describe('benchRow', () => {
  const position = { name: 'Start position', fen: START_FEN, depth: 10 };

  it('is not stopped early when the requested depth completed', () => {
    expect(benchRow(position, { depth: 10, nodes: 500, elapsedMs: 400, partial: false })).toEqual({
      name: 'Start position', requestedDepth: 10, depth: 10, nodes: 500, elapsedMs: 400, stoppedEarly: false,
    });
  });

  it('is stopped early when the search was cut off or ended below the depth', () => {
    expect(benchRow(position, { depth: 8, nodes: 500, elapsedMs: 4000, partial: true }).stoppedEarly).toBe(true);
    expect(benchRow(position, { depth: 9, nodes: 500, elapsedMs: 4000, partial: false }).stoppedEarly).toBe(true);
  });
});

describe('summarise', () => {
  it('totals nodes and time and keeps the rows in order', () => {
    const rows = [row(1_000_000, 1000, 'a'), row(300_000, 500, 'b')];
    const summary = summarise(rows);
    expect(summary.totalNodes).toBe(1_300_000);
    expect(summary.totalMs).toBe(1500);
    expect(summary.rows.map((r) => r.name)).toEqual(['a', 'b']);
  });

  it('rates total nodes over total time, not the mean of the rates', () => {
    // Rates 1M/s and 0.6M/s: their mean is 800,000; the suite ran at 1.3M nodes in 1.5 s
    expect(summarise([row(1_000_000, 1000), row(300_000, 500)]).nodesPerSecond).toBe(866_667);
  });

  it('has no rate without measured time', () => {
    expect(summarise([]).nodesPerSecond).toBeNull();
    expect(summarise([row(10, 0)]).nodesPerSecond).toBeNull();
  });
});
