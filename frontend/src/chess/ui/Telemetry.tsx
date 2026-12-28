import { useEffect, useId, useRef, useState } from 'react';
import type { WhiteScore } from '../protocol';
import { CopyButton } from './CopyButton';
import { fullmoveNumber, sideToMove } from './fen';
import { formatPv, PV_LOG_MOVES } from './pv';
import { formatCount as count, formatTime, NPS_MIN_SAMPLE_MS, throughput } from './searchLog';
import type { BookPlay, PlayedMove, TelemetryLine } from './useChessGame';

const LABEL = 'text-xs uppercase tracking-[0.12em] text-[#4b5563]';

function formatScore(score: WhiteScore): string {
  if (score.kind === 'mate') return `${score.whiteMateIn < 0 ? '\u2212' : '+'}M${Math.abs(score.whiteMateIn)}`;
  const pawns = score.whiteCentipawns / 100;
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(2).replace('-', '\u2212')}`;
}

const NUMERIC_CELL = 'whitespace-nowrap border-[#1f3c5c]/20 py-0.5 pl-3 text-right font-normal';
const TEXT_CELL = 'whitespace-nowrap border-[#1f3c5c]/20 py-0.5 pl-3 text-left font-normal';
// From sm only, as there is no room at phone width; takes the table's spare width and cuts the rest
const LINE_CELL = `${TEXT_CELL} hidden w-full max-w-0 truncate sm:table-cell`;

/** A line's opening moves in numbered SAN, or '' while it is hidden or there is none. */
const lineText = (line: TelemetryLine, moves?: number) => formatPv(line.rootFen, line.pvSan.slice(0, moves));

/** Every completed depth of the current search; scrolls inside a fixed height. */
function SearchLog({ id, lines }: { id: string; lines: TelemetryLine[] }) {
  return (
    <div id={id} className="mt-2 max-h-40 overflow-y-auto custom-scrollbar">
      {lines.length === 0 ? (
        <p className="m-0 text-xs text-[#4b5563]">No depths yet.</p>
      ) : (
        // Separate borders, so the header's hairline stays with the sticky header
        <table className="w-full border-separate border-spacing-0 font-mono text-xs tabular-nums text-[#1f3c5c]">
          <caption className="sr-only">Search log, one row per completed depth; scores from White's point of view</caption>
          <thead className="sticky top-0 bg-[#f4ebde] text-[#4b5563]">
            <tr>
              {['Depth', 'Score', 'Nodes', 'Time'].map((h) => <th key={h} scope="col" className={`${NUMERIC_CELL} border-b`}>{h}</th>)}
              <th scope="col" className={`${TEXT_CELL} border-b`}>Best</th>
              <th scope="col" className={`${LINE_CELL} border-b`}>Line</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.depth}>
                <th scope="row" className={NUMERIC_CELL}>{l.depth}</th>
                <td className={NUMERIC_CELL}>{formatScore(l.score)}</td>
                <td className={NUMERIC_CELL}>{count(l.nodes)}</td>
                <td className={NUMERIC_CELL}>{formatTime(l.elapsedMs)}</td>
                <td className={TEXT_CELL}>{l.bestMoveSan}</td>
                <td className={LINE_CELL} title={lineText(l, PV_LOG_MOVES) || undefined}>{lineText(l, PV_LOG_MOVES) || '…'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

interface TelemetryProps {
  line: TelemetryLine | null;
  lines: TelemetryLine[]; // The search log
  book: BookPlay | null;
  thinking: boolean;
  note?: string;
}

/** The engine's latest completed depth, or that its last move came from the opening book. */
export function Telemetry({ line, lines, book, thinking, note }: TelemetryProps) {
  // Kept here, not in the log, so an open log stays open from one engine turn to the next
  const [logOpen, setLogOpen] = useState(false);
  const logId = useId();
  const hasLog = !book && (line !== null || lines.length > 0);
  const nps = line && throughput(line);
  const pv = line ? lineText(line) : '';
  const rows: [string, string, boolean?][] = line
    ? [
        ['Depth', String(line.depth)],
        ['Score', formatScore(line.score)],
        ['Nodes', count(line.nodes)],
        ['Nodes/s', nps === null ? '' : count(nps), nps === null],
        ['Time', formatTime(line.elapsedMs)],
        ['Best move', line.bestMoveSan],
      ]
    : [];
  return (
    <section aria-label="Engine search" className="rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde] px-4 py-3">
      <div className="mb-2 flex items-baseline gap-3">
        {book ? (
          <p className={`${LABEL} m-0 shrink-0 whitespace-nowrap`}>Opening book</p>
        ) : (
          <p className={`${LABEL} m-0 shrink-0 whitespace-nowrap`} title="Scores are from White's point of view">{thinking ? 'Engine thinking…' : 'Last search'}<span className="sr-only"> (scores from White's point of view)</span></p>
        )}
        {/* Visual only: the full sentence is in the page for screen readers */}
        {note && <span aria-hidden="true" className="ml-auto hidden min-w-0 truncate text-xs text-[#4b5563] lg:inline">{note}</span>}
        {/* In the header row, so the closed log costs no height of its own */}
        {hasLog && (
          <button type="button" aria-expanded={logOpen} aria-controls={logOpen ? logId : undefined} onClick={() => setLogOpen((o) => !o)}
            className={`${LABEL} ml-auto shrink-0 cursor-pointer whitespace-nowrap border-0 bg-transparent p-0 leading-4 hover:text-[#1f3c5c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c] lg:ml-0`}>
            <span className="sr-only">Search </span>Log · {lines.length}<span className="sr-only"> {lines.length === 1 ? 'depth' : 'depths'}</span>{' '}
            <span aria-hidden="true" className={`inline-block ${logOpen ? 'rotate-90' : ''}`}>›</span>
          </button>
        )}
      </div>
      {book ? (
        <p className="m-0 break-words text-sm text-[#1f3c5c] sm:truncate" title={book.name ?? undefined}>Book move{book.name && ` · ${book.name}`}</p>
      ) : rows.length === 0 ? (
        <p className="m-0 text-sm text-[#4b5563]">No search yet.</p>
      ) : (
        // One row from lg; an extreme value wraps to a second row instead of overlapping
        <dl className="m-0 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 font-mono tabular-nums lg:flex lg:flex-wrap lg:justify-start lg:gap-x-4 lg:gap-y-2">
          {rows.map(([label, value, tooShort]) => (
            // From lg the Line item below starts with the best move, so it takes that slot
            <div key={label} className={`min-w-0 lg:min-w-max ${label === 'Best move' ? 'lg:hidden' : ''}`}>
              <dt className="whitespace-nowrap text-xs uppercase tracking-[0.04em] text-[#4b5563]">{label}</dt>
              <dd className="m-0 text-sm font-bold text-[#1f3c5c] lg:whitespace-nowrap">
                {tooShort ? (
                  <span title={`Shown for searches of ${NPS_MIN_SAMPLE_MS} ms or more`}>
                    <span aria-hidden="true" className="text-xs font-normal text-[#4b5563]">{`<${NPS_MIN_SAMPLE_MS} ms`}</span>
                    <span className="sr-only">Not shown: the search took under {NPS_MIN_SAMPLE_MS} ms</span>
                  </span>
                ) : value}
              </dd>
            </div>
          ))}
          {/* Full width below the numbers on phones. From lg it replaces Best move, takes the rest
              of the row and is cut to one line; the full line is in the title and the log. */}
          <div className="col-span-full min-w-0 lg:min-w-[10rem] lg:flex-1 lg:basis-0">
            <dt className="truncate text-xs uppercase tracking-[0.04em] text-[#4b5563]">Line</dt>
            <dd className="m-0 break-words text-sm font-bold text-[#1f3c5c] lg:truncate" title={pv || undefined}>{pv || '…'}</dd>
          </div>
        </dl>
      )}
      {hasLog && logOpen && <SearchLog id={logId} lines={lines} />}
    </section>
  );
}

interface MoveListProps {
  startFen: string;
  history: PlayedMove[];
  opening: string | null;
  fen: string | null; // The current position, if any
  pgn: () => string;
  onCopied: (text: string) => void; // Announces the outcome
}

/** Numbered moves; a game from a FEN may start with Black's move. */
export function MoveList({ startFen, history, opening, fen, pgn, onCopied }: MoveListProps) {
  const [copyFailed, setCopyFailed] = useState(false);
  const copied = (what: string) => (ok: boolean) => {
    setCopyFailed(!ok);
    onCopied(ok ? `${what} copied.` : `Could not copy the ${what}.`);
  };
  const blackFirst = sideToMove(startFen) === 'b';
  const first = fullmoveNumber(startFen);
  const cells = blackFirst ? [null, ...history] : history;
  const rows = Array.from({ length: Math.ceil(cells.length / 2) }, (_, i) => cells.slice(i * 2, i * 2 + 2));
  // Only the list scrolls: scrollIntoView would move the page and the sheet as well
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [history.length]);
  return (
    // From lg the list has no height of its own (h-0 + grow): it fills the space the board
    // leaves beside it and scrolls, instead of making the column taller than the board.
    <section aria-label="Moves" className="rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde] px-4 py-3 lg:flex lg:grow lg:flex-col">
      {/* One line; a long name is cut visually but stays whole in the text and the tooltip.
          The buttons' negative margin keeps the row at the label's height (24px - 2 * 4px). */}
      <div className="mb-2 flex items-center gap-2">
        <p className={`${LABEL} m-0 min-w-0 flex-1 truncate`} title={opening ?? undefined}>
          Moves{opening && <span className="hidden normal-case tracking-normal sm:inline"> · {opening}</span>}
        </p>
        <div className="flex shrink-0 gap-1 -my-1">
          <CopyButton label="FEN" disabled={!fen} text={() => fen ?? ''} onResult={copied('FEN')} />
          <CopyButton label="PGN" disabled={!fen} text={pgn} onResult={copied('PGN')} />
        </div>
      </div>
      {copyFailed && <p className="m-0 mb-2 text-xs text-[#9a3b28]">Your browser blocked the clipboard.</p>}
      {history.length === 0 ? (
        <p className="m-0 min-h-16 text-sm text-[#4b5563] lg:min-h-10">No moves yet.</p>
      ) : (
        <ol ref={list} className="m-0 h-24 list-none overflow-y-auto p-0 font-mono tabular-nums text-sm custom-scrollbar lg:h-0 lg:min-h-10 lg:grow">
          {rows.map(([white, black], i) => (
            <li key={i} className="grid grid-cols-[2.5rem_5rem_5rem] gap-2 text-[#1f3c5c]">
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
