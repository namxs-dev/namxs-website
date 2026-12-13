import { useState } from 'react';
import type { SearchLine, WhiteScore } from '../protocol';
import { CopyButton } from './CopyButton';
import { fullmoveNumber, sideToMove } from './fen';
import type { BookPlay, PlayedMove } from './useChessGame';

const LABEL = 'text-xs uppercase tracking-[0.12em] text-[#4b5563]';

function formatScore(score: WhiteScore): string {
  if (score.kind === 'mate') return `${score.whiteMateIn < 0 ? '\u2212' : '+'}M${Math.abs(score.whiteMateIn)}`;
  const pawns = score.whiteCentipawns / 100;
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(2).replace('-', '\u2212')}`;
}

const formatTime = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`);

const count = (n: number) => Math.round(n).toLocaleString('en-US');

/** The engine's latest completed depth, or that its last move came from the opening book. */
export function Telemetry({ line, book, thinking, note }: { line: (SearchLine & { bestMoveSan?: string }) | null; book: BookPlay | null; thinking: boolean; note?: string }) {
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
      <div className="mb-2 flex items-baseline justify-between gap-3">
        {book ? (
          <p className={`${LABEL} m-0 shrink-0 whitespace-nowrap`}>Opening book</p>
        ) : (
          <p className={`${LABEL} m-0 shrink-0 whitespace-nowrap`} title="Scores are from White's point of view">{thinking ? 'Engine thinking…' : 'Last search'}<span className="sr-only"> (scores from White's point of view)</span></p>
        )}
        {/* Visual only: the full sentence is in the page for screen readers */}
        {note && <span aria-hidden="true" className="hidden min-w-0 truncate text-xs text-[#4b5563] lg:inline">{note}</span>}
      </div>
      {book ? (
        <p className="m-0 truncate text-sm text-[#1f3c5c]" title={book.name ?? undefined}>Book move{book.name && ` · ${book.name}`}</p>
      ) : rows.length === 0 ? (
        <p className="m-0 text-sm text-[#4b5563]">No search yet.</p>
      ) : (
        // One row from lg; an extreme value wraps to a second row instead of overlapping
        <dl className="m-0 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 font-mono tabular-nums lg:flex lg:flex-wrap lg:justify-start lg:gap-x-4 lg:gap-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="min-w-0 lg:min-w-max">
              <dt className="whitespace-nowrap text-xs uppercase tracking-[0.04em] text-[#4b5563]">{label}</dt>
              <dd className="m-0 text-sm font-bold text-[#1f3c5c] lg:whitespace-nowrap">{value}</dd>
            </div>
          ))}
        </dl>
      )}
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
  return (
    // From lg the list has no height of its own (h-0 + grow): it fills the space the board
    // leaves beside it and scrolls, instead of making the column taller than the board.
    <section aria-label="Moves" className="rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde] px-4 py-3 lg:flex lg:grow lg:flex-col">
      {/* One line; a long name is cut visually but stays whole in the text and the tooltip.
          The buttons' negative margin keeps the row at the label's height (24px - 2 * 4px). */}
      <div className="mb-2 flex items-center gap-2">
        <p className={`${LABEL} m-0 min-w-0 flex-1 truncate`} title={opening ?? undefined}>
          Moves{opening && <span className="normal-case tracking-normal"> · {opening}</span>}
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
        <ol className="m-0 h-24 list-none overflow-y-auto p-0 font-mono tabular-nums text-sm custom-scrollbar lg:h-0 lg:min-h-10 lg:grow">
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
