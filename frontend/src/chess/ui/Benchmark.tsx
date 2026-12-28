import { useId } from 'react';
import type { Ref } from 'react';
import { BENCH_POSITIONS } from '../bench';
import { formatCount, formatTime } from './searchLog';
import type { BenchState } from './useBenchmark';

const LABEL = 'text-xs uppercase tracking-[0.12em] text-[#4b5563]';
const BUTTON =
  'min-h-11 rounded-full border border-[#1f3c5c]/60 px-3 py-1.5 text-sm sm:min-h-0 text-[#1f3c5c] hover:bg-[#1f3c5c]/5 aria-disabled:opacity-40 aria-disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]';
// The search log's table conventions
const NUMERIC_CELL = 'border-[#1f3c5c]/20 py-0.5 pl-3 text-right font-normal';
const TEXT_CELL = 'border-[#1f3c5c]/20 py-0.5 pr-3 text-left font-normal';
const WARN = 'text-[#9a3b28]';

interface BenchmarkProps {
  state: BenchState;
  blocked: string | null; // Why Run is unavailable, if it is
  onRun: () => void;
  onCancel: () => void;
  headingRef?: Ref<HTMLHeadingElement>; // Focused when the Projects tab links here
}

export default function Benchmark({ state, blocked, onRun, onCancel, headingRef }: BenchmarkProps) {
  const headingId = useId();
  const hintId = useId();
  const running = state.phase === 'running';
  const done = state.phase === 'done' ? state : null;
  const failed = done?.failure ? { ...done.failure, name: BENCH_POSITIONS[done.failure.index]?.name ?? '' } : null;
  const showHint = !running && blocked !== null;
  return (
    <section aria-labelledby={headingId} className="grid gap-2">
      <h3 id={headingId} ref={headingRef} tabIndex={-1}
        className={`${LABEL} m-0 font-normal outline-none`}>Benchmark</h3>
      <p className="m-0 text-sm leading-snug">
        Searches {BENCH_POSITIONS.length} fixed positions with the WebAssembly engine on one thread of your device.
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {/* One button, so focus stays on it when Run becomes Cancel */}
        <button type="button" aria-disabled={showHint} onClick={running ? onCancel : showHint ? undefined : onRun} className={BUTTON}
          aria-describedby={showHint ? hintId : undefined}>
          {running ? 'Cancel' : 'Run benchmark'}
        </button>
        {showHint && <p id={hintId} className="m-0 text-xs text-[#4b5563]">{blocked}</p>}
        {running && (
          <p className="m-0 font-mono text-xs tabular-nums text-[#4b5563]">
            {state.index + 1} / {BENCH_POSITIONS.length} · {BENCH_POSITIONS[state.index]?.name}
          </p>
        )}
      </div>
      {failed && <p className={`m-0 text-sm ${WARN}`}>Stopped at {failed.name}: {failed.message}</p>}
      {done && done.summary.rows.length > 0 && (
        <div className="grid gap-2">
          <p className="m-0 font-mono tabular-nums">
            <span className="text-lg font-bold">{done.summary.nodesPerSecond === null ? '–' : formatCount(done.summary.nodesPerSecond)}</span>{' '}
            <span className="text-xs text-[#4b5563]">
              nodes/s over {formatCount(done.summary.totalNodes)} nodes in {formatTime(done.summary.totalMs)}
              {failed && `, ${done.summary.rows.length} of ${BENCH_POSITIONS.length} positions`}
            </span>
          </p>
          <table className="w-full border-separate border-spacing-0 font-mono text-xs tabular-nums text-[#1f3c5c]">
            <caption className="sr-only">Benchmark results, one row per position</caption>
            <thead className="text-[#4b5563]">
              <tr>
                <th scope="col" className={`${TEXT_CELL} border-b`}>Position</th>
                {['Depth', 'Nodes', 'Time'].map((h) => <th key={h} scope="col" className={`${NUMERIC_CELL} border-b`}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {done.summary.rows.map((r) => (
                <tr key={r.name}>
                  <th scope="row" className={TEXT_CELL}>{r.name}</th>
                  <td className={NUMERIC_CELL}>
                    {r.depth}
                    {r.stoppedEarly && <span className={WARN}> of {r.requestedDepth}, stopped early</span>}
                  </td>
                  <td className={NUMERIC_CELL}>{formatCount(r.nodes)}</td>
                  <td className={NUMERIC_CELL}>{formatTime(r.elapsedMs)}</td>
                </tr>
              ))}
              {failed && (
                <tr>
                  <th scope="row" className={TEXT_CELL}>{failed.name}</th>
                  <td colSpan={3} className={`${NUMERIC_CELL} ${WARN}`}>failed</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
