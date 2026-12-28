import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { MAX_FEN_LENGTH } from './fen';
import type { Colour } from './fen';

const LABEL = 'text-xs uppercase tracking-[0.12em] text-[#4b5563]';
const FIELD =
  'rounded-lg border border-[#1f3c5c]/60 bg-[#f9f4e8] min-h-11 px-2 py-1.5 text-[#1f3c5c] sm:min-h-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1f3c5c] disabled:opacity-40 aria-disabled:opacity-40';
const SELECT = `${FIELD} appearance-none pr-7 bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2012%2012'%20fill='none'%20stroke='%231f3c5c'%20stroke-width='1.5'%3E%3Cpath%20d='M2.5%204.5%206%208l3.5-3.5'/%3E%3C/svg%3E")] bg-[length:0.75rem] bg-[right_0.5rem_center] bg-no-repeat`;
const RADIO = 'h-4 w-4 shrink-0 accent-[#1f3c5c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]';
const BUTTON =
  'min-h-11 rounded-full border border-[#1f3c5c]/60 px-3 py-1.5 text-sm sm:min-h-0 text-[#1f3c5c] hover:bg-[#1f3c5c]/5 aria-disabled:opacity-40 aria-disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]';

interface ControlsProps {
  disabled: boolean;
  initialColour: Colour; // The colour of a resumed game
  depth: number;
  onDepth: (depth: number) => void;
  onNewGame: (colour: Colour) => void;
  onFlip: () => void;
  canTakeBack: boolean;
  onTakeBack: () => void;
  onLoadFen: (fen: string, colour: Colour) => void;
  children?: ReactNode; // A further section at the end of "More options"
}

// Separates each section of "More options" from the one above
// Margins, not gap: a <details> lays its content out in its own block box
const SECTION = 'mt-4 border-t border-[#1f3c5c]/15 pt-3';

const DEPTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function Controls({ disabled, initialColour, depth, onDepth, onNewGame, onFlip, canTakeBack, onTakeBack, onLoadFen, children }: ControlsProps) {
  const [colour, setColour] = useState(initialColour);
  const [fen, setFen] = useState('');

  const submitFen = (event: FormEvent) => {
    event.preventDefault();
    if (!disabled && fen.trim()) onLoadFen(fen, colour);
  };

  return (
    <section aria-label="Game controls" className="grid gap-3 rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde] px-4 py-3 text-sm text-[#1f3c5c]">
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1">
          <span className={LABEL}>Play as</span>
          <select value={colour} disabled={disabled} onChange={(e) => setColour(e.target.value === 'b' ? 'b' : 'w')}
            className={SELECT}>
            <option value="w">White</option>
            <option value="b">Black</option>
          </select>
        </label>
        <label className="grid gap-1">
          <span className={LABEL}>Depth</span>
          <select value={depth} disabled={disabled} onChange={(e) => onDepth(Number(e.target.value))}
            className={`${SELECT} font-mono tabular-nums`}>
            {DEPTHS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        {/* aria-disabled, not disabled: these can become unavailable while they hold the focus */}
        {/* Wrap together, so that no single button is left on its own row */}
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-disabled={disabled} onClick={() => { if (!disabled) onNewGame(colour); }} className={BUTTON}>New game</button>
          <button type="button" onClick={onFlip} className={BUTTON}>Flip board</button>
          <button type="button" aria-disabled={!canTakeBack} onClick={() => { if (canTakeBack) onTakeBack(); }} className={BUTTON}>Take back</button>
        </div>
      </div>

      <details className="group">
      <summary className="pointer-coarse:-mb-2 flex min-h-6 cursor-pointer list-none items-center gap-2 pointer-coarse:min-h-11 text-xs uppercase tracking-[0.12em] text-[#4b5563] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c] [&::-webkit-details-marker]:hidden">
        More options <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-90">›</span>
      </summary>
      <fieldset className="m-0 mt-3 grid gap-1 border-0 p-0">
        <legend className={`${LABEL} mb-1 p-0`}>Engine</legend>
        <label className="flex items-center gap-2 py-0.5">
          <input type="radio" name="backend" checked readOnly className={RADIO} /> In browser (WebAssembly)
        </label>
        <label className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-dashed border-[#1f3c5c]/35 px-2 py-1 text-[#4b5563]">
          <input type="radio" name="backend" disabled aria-describedby="homelab-note" className={RADIO} /> Homelab server
          <span aria-hidden="true" className="ml-auto rounded-full border border-[#1f3c5c]/40 px-2 py-0.5 text-xs uppercase tracking-[0.12em]">Planned</span>
          <span id="homelab-note" className="sr-only">Not deployed yet</span>
        </label>
      </fieldset>

      <form onSubmit={submitFen} className={`grid gap-1 ${SECTION}`}>
        <label htmlFor="start-fen" className={LABEL}>Start from FEN</label>
        <div className="flex min-w-0 gap-2">
          <input id="start-fen" value={fen} onChange={(e) => setFen(e.target.value)} readOnly={disabled} aria-disabled={disabled} spellCheck={false} maxLength={MAX_FEN_LENGTH}
            className={`${FIELD} min-w-0 flex-1 font-mono text-xs`} />
          <button type="submit" aria-disabled={disabled} className={BUTTON}>Load</button>
        </div>
      </form>
      {children && <div className={SECTION}>{children}</div>}
      </details>
    </section>
  );
}
