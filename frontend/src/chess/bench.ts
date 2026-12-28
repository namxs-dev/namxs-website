import { START_FEN } from './protocol';
import type { SearchLine } from './protocol';

export interface BenchPosition {
  name: string;
  fen: string;
  depth: number; // Fixed, so every run does the same work
}

/** A search still running after this long is cut off at its last completed depth. */
export const BENCH_TIME_CAP_MS = 4000;

// Depths chosen for about 0.5M nodes each with the classical evaluation (about 0.5 s at 1M nodes/s),
// so a slower device still finishes well inside the cap.
export const BENCH_POSITIONS: readonly BenchPosition[] = [
  { name: 'Start position', fen: START_FEN, depth: 10 },
  { name: 'Kiwipete', fen: 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q2/PPPBBPPP/R3K2R w KQkq - 0 1', depth: 8 },
  // Queen's Gambit Declined, Orthodox: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6
  { name: "Queen's Gambit Declined", fen: 'r1bq1rk1/pp1nbppp/2p1pn2/3p2B1/2PP4/2N1PN2/PP3PPP/2RQKB1R w K - 0 8', depth: 9 },
  { name: 'Rook endgame', fen: '8/5pk1/6p1/3R4/7P/5PK1/r5P1/8 w - - 0 40', depth: 15 },
];

export interface BenchRow {
  name: string;
  requestedDepth: number;
  depth: number; // Deepest completed
  nodes: number;
  elapsedMs: number;
  stoppedEarly: boolean; // Finished below the requested depth, usually at the time cap
}

export interface BenchSummary {
  rows: BenchRow[];
  totalNodes: number;
  totalMs: number;
  nodesPerSecond: number | null; // Null when no time was measured
}

/** One position's row, from the search's final line; `partial` marks a search cut off by the client. */
export function benchRow(position: BenchPosition, line: Pick<SearchLine, 'depth' | 'nodes' | 'elapsedMs'> & { partial: boolean }): BenchRow {
  return {
    name: position.name,
    requestedDepth: position.depth,
    depth: line.depth,
    nodes: line.nodes,
    elapsedMs: line.elapsedMs,
    stoppedEarly: line.partial || line.depth < position.depth,
  };
}

/**
 * Totals for a run. The rate is total nodes over total time, not the mean of the per-position
 * rates: that is the rate the device sustained over the whole suite, and it weights each
 * position by the time it took, so a short search (whose timing is the least precise) cannot
 * move the result as much as a long one.
 */
export function summarise(rows: readonly BenchRow[]): BenchSummary {
  const totalNodes = rows.reduce((sum, r) => sum + r.nodes, 0);
  const totalMs = rows.reduce((sum, r) => sum + r.elapsedMs, 0);
  return {
    rows: [...rows],
    totalNodes,
    totalMs,
    nodesPerSecond: totalMs > 0 ? Math.round((totalNodes / totalMs) * 1000) : null,
  };
}
