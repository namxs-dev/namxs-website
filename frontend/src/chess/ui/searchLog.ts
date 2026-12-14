import type { SearchLine } from '../protocol';

/** Shortest search, in ms, whose node rate is worth showing; shorter samples are mostly timer noise. */
export const NPS_MIN_SAMPLE_MS = 50;

/** Nodes per second for a line, or null when its sample is too short to be meaningful. */
export function throughput(line: Pick<SearchLine, 'nodes' | 'elapsedMs'>): number | null {
  if (!(line.elapsedMs >= NPS_MIN_SAMPLE_MS)) return null;
  return Math.round((line.nodes / line.elapsedMs) * 1000);
}

/** Adds a line to a search log: a line for a depth already logged replaces it; the log stays in depth order. */
export function appendLine<T extends { depth: number }>(lines: readonly T[], line: T): T[] {
  return [...lines.filter((l) => l.depth !== line.depth), line].sort((a, b) => a.depth - b.depth);
}

/** Milliseconds under a second, seconds to two places from there. */
export const formatTime = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`);

/** A whole count with thousands separators. */
export const formatCount = (n: number) => Math.round(n).toLocaleString('en-US');
