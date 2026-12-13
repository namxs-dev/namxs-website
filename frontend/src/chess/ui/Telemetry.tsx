import type { SearchLine, WhiteScore } from '../protocol';
import { fullmoveNumber, sideToMove } from './fen';
import type { PlayedMove } from './useChessGame';

const LABEL = 'text-xs uppercase tracking-[0.12em] text-[#4b5563]';

function formatScore(score: WhiteScore): string {
  if (score.kind === 'mate') return `${score.whiteMateIn < 0 ? '\u2212' : '+'}M${Math.abs(score.whiteMateIn)}`;
  const pawns = score.whiteCentipawns / 100;
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(2).replace('-', '\u2212')}`;
}

const formatTime = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`);

const count = (n: number) => Math.round(n).toLocaleString('en-US');

/** The engine's latest completed depth. */
export function Telemetry({ line, thinking }: { line: (SearchLine & { bestMoveSan?: string }) | null; thinking: boolean }) {
  const rows: [string, string][] = line
    ? [
        ['Depth', String(line.depth)],
        ['Score', formatScore(line.score)],
        ['Nodes', count(line.nodes)],
        ['Nodes/s', line.nodesPerSecond === null ? '–' : count(line.nodesPerSecond)],
        ['Time', formatTime(line.elapsedMs)],
        ['Best move', line.bestMoveSan ?? line.bestMove],
      ]
    : [];
  return (
    <section aria-label="Engine search" className="rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde] px-4 py-3">
      <p className={`${LABEL} mb-2`} title="Scores are from White's point of view">{thinking ? 'Engine thinking…' : 'Last search'}<span className="sr-only"> (scores from White's point of view)</span></p>
      {rows.length === 0 ? (
        <p className="m-0 text-sm text-[#4b5563]">No search yet.</p>
      ) : (
        <dl className="m-0 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 font-mono tabular-nums">
          {rows.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="whitespace-nowrap text-xs uppercase tracking-[0.04em] text-[#4b5563]">{label}</dt>
              <dd className="m-0 text-sm font-bold text-[#1f3c5c]">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

/** Numbered moves; a game from a FEN may start with Black's move. */
export function MoveList({ startFen, history }: { startFen: string; history: PlayedMove[] }) {
  const blackFirst = sideToMove(startFen) === 'b';
  const first = fullmoveNumber(startFen);
  const cells = blackFirst ? [null, ...history] : history;
  const rows = Array.from({ length: Math.ceil(cells.length / 2) }, (_, i) => cells.slice(i * 2, i * 2 + 2));
  return (
    <section aria-label="Moves" className="rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde] px-4 py-3">
      <p className={`${LABEL} mb-2`}>Moves</p>
      {history.length === 0 ? (
        <p className="m-0 min-h-16 text-sm text-[#4b5563]">No moves yet.</p>
      ) : (
        <ol className="m-0 h-24 list-none overflow-y-auto p-0 font-mono tabular-nums text-sm custom-scrollbar">
          {rows.map(([white, black], i) => (
            <li key={i} className="grid grid-cols-[3rem_1fr_1fr] gap-2 text-[#1f3c5c]">
              <span className="text-[#4b5563]">{first + i}.</span>
              <span>{white ? white.san : '…'}</span>
              <span>{black?.san ?? ''}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
