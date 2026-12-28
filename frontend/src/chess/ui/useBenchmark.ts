import { useEffect, useRef, useState } from 'react';
import type { ChessBackend } from '../backend';
import { BENCH_POSITIONS, BENCH_TIME_CAP_MS, benchRow, summarise } from '../bench';
import type { BenchPosition, BenchRow, BenchSummary } from '../bench';
import { EngineClient } from '../engineClient';
import { formatCount } from './searchLog';

/** The position a run stopped at, and why. */
export interface BenchFailure {
  index: number;
  message: string;
}

export type BenchState =
  | { phase: 'idle' }
  | { phase: 'running'; index: number } // Index of the position being searched
  // A failed run keeps the positions it completed
  | { phase: 'done'; summary: BenchSummary; failure: BenchFailure | null };

export interface BenchRun {
  rows: BenchRow[];
  failure: BenchFailure | null; // The rest of the positions were not run
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Searches each position in turn from a fresh game, never two at once; stops at the first failure. */
export async function runBench(
  backend: Pick<ChessBackend, 'newGame' | 'setPosition' | 'search'>,
  positions: readonly BenchPosition[],
  onStart: (index: number) => void,
): Promise<BenchRun> {
  const rows: BenchRow[] = [];
  for (const [index, position] of positions.entries()) {
    onStart(index);
    try {
      await backend.newGame(); // Clears what the previous search left behind
      await backend.setPosition(position.fen);
      rows.push(benchRow(position, await backend.search({ depth: position.depth, timeMs: BENCH_TIME_CAP_MS })));
    } catch (error) {
      return { rows, failure: { index, message: errorText(error) } };
    }
  }
  return { rows, failure: null };
}

/** The benchmark, on its own short-lived engine so the game's engine is left alone. */
export function useBenchmark(announce: (text: string) => void) {
  const [state, setState] = useState<BenchState>({ phase: 'idle' });
  const active = useRef<EngineClient | null>(null);

  const stop = () => {
    active.current?.dispose();
    active.current = null;
  };

  useEffect(() => stop, []);

  const run = async () => {
    if (active.current) return;
    const client = new EngineClient();
    active.current = client;
    const current = () => active.current === client; // False once cancelled or unmounted
    setState({ phase: 'running', index: 0 });
    announce('Benchmark started.');
    let result: BenchRun;
    try {
      await client.init();
      result = await runBench(client, BENCH_POSITIONS, (index) => {
        if (current()) setState({ phase: 'running', index });
      });
    } catch (error) {
      result = { rows: [], failure: { index: 0, message: errorText(error) } };
    }
    if (!current()) return;
    stop();
    const summary = summarise(result.rows);
    setState({ phase: 'done', summary, failure: result.failure });
    const rate = summary.nodesPerSecond === null ? '' : ` ${formatCount(summary.nodesPerSecond)} nodes per second.`;
    announce(result.failure
      ? `The benchmark stopped at ${BENCH_POSITIONS[result.failure.index].name}: ${result.failure.message}`
      : `Benchmark finished.${rate}`);
  };

  const cancel = () => {
    if (!active.current) return;
    stop();
    setState({ phase: 'idle' });
    announce('Benchmark cancelled.');
  };

  return { state, run, cancel };
}
