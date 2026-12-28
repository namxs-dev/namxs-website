import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Position } from '../protocol';
import { COLOUR_NAMES, PIECE_NAMES, parseBoard, sideToMove, squareIndex, squareName } from './fen';
import type { Colour, PieceType } from './fen';
import { PieceIcon } from './Piece';

const PROMOTIONS: PieceType[] = ['q', 'r', 'b', 'n'];
// A rank or file label in a corner of an edge square, clear of the piece; the square's name is its label
const COORDINATE = 'pointer-events-none absolute text-[length:max(9px,2.2cqw)] leading-none tabular-nums text-[#1f3c5c]';

interface BoardProps {
  position: Position | null;
  orientation: Colour; // Colour shown at the bottom
  lastMove: string | null;
  interactive: boolean;
  onMove: (uci: string) => void;
}

/** Square indices from the top-left corner as seen by the player. */
function displayOrder(orientation: Colour): number[] {
  return Array.from({ length: 64 }, (_, i) => {
    const row = Math.floor(i / 8);
    const col = i % 8;
    return orientation === 'w' ? (7 - row) * 8 + col : row * 8 + (7 - col);
  });
}

export default function Board({ position, orientation, lastMove, interactive, onMove }: BoardProps) {
  const fen = position?.fen ?? '';
  const squares = parseBoard(fen);
  const order = displayOrder(orientation);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [focus, setFocus] = useState(0); // Index into `order`
  // Remembered per position object, so a new one clears them without an effect, even with the same FEN
  const [selection, setSelection] = useState<{ position: Position | null; square: number } | null>(null);
  const [promotion, setPromotion] = useState<{ position: Position | null; move: string } | null>(null);

  const selected = selection && selection.position === position ? selection.square : null;
  const pendingPromotion = promotion && promotion.position === position ? promotion.move : null;
  const moves = position?.legalMoves ?? [];
  const toMove = sideToMove(fen);
  const fromSelected = selected === null ? [] : moves.filter((m) => m.startsWith(squareName(selected)));
  const targets = new Set(fromSelected.map((m) => squareIndex(m.slice(2, 4))));
  const checkedKing = position?.inCheck
    ? squares.findIndex((p) => p?.type === 'k' && p.colour === toMove)
    : -1;
  const lastSquares = lastMove ? [lastMove.slice(0, 2), lastMove.slice(2, 4)].map(squareIndex) : [];

  const focusSquare = (name: string) => {
    const index = order.indexOf(squareIndex(name));
    setFocus(index);
    buttons.current[index]?.focus();
  };

  /** Escape returns focus to the pawn; focus or a click elsewhere just closes it. */
  const closePromotion = (refocus: boolean) => {
    if (refocus && pendingPromotion) focusSquare(pendingPromotion.slice(0, 2));
    setPromotion(null);
  };

  /** The picker goes, so focus moves to the square the piece lands on. */
  const promote = (move: string, type: PieceType) => {
    focusSquare(move.slice(2, 4));
    setPromotion(null);
    onMove(`${move}${type}`);
  };

  const choose = (square: number) => {
    setPromotion(null);
    if (!interactive) return;
    if (selected !== null && targets.has(square)) {
      const candidates = fromSelected.filter((m) => m.slice(2, 4) === squareName(square));
      const [first] = candidates;
      if (candidates.length > 1 && first) setPromotion({ position, move: first.slice(0, 4) });
      else if (first) onMove(first);
      setSelection(null);
      return;
    }
    const canMove = moves.some((m) => m.startsWith(squareName(square)));
    setSelection(canMove && square !== selected ? { position, square } : null);
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const row = Math.floor(index / 8) + (Math.abs(step) === 8 ? Math.sign(step) : 0);
    const col = (index % 8) + (Math.abs(step) === 1 ? step : 0);
    if (row < 0 || row > 7 || col < 0 || col > 7) return;
    setFocus(row * 8 + col);
    buttons.current[row * 8 + col]?.focus();
  };

  const describe = (square: number): string => {
    const piece = squares[square];
    const parts = [squareName(square), piece ? `${COLOUR_NAMES[piece.colour].toLowerCase()} ${PIECE_NAMES[piece.type]}` : 'empty'];
    if (square === selected) parts.push('selected');
    if (targets.has(square)) parts.push('legal move');
    if (square === checkedKing) parts.push('in check');
    return parts.join(', ');
  };

  return (
    <div className="@container relative w-full">
      <div role="grid" aria-label="Chess board" className="grid grid-cols-8 grid-rows-8 aspect-square w-full overflow-hidden rounded-lg border border-[#1f3c5c]">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((row) => (
          <div role="row" key={row} className="contents">
            {order.slice(row * 8, row * 8 + 8).map((square, col) => {
              const index = row * 8 + col;
              const piece = squares[square];
              const dark = (Math.floor(square / 8) + (square % 8)) % 2 === 0;
              const tint =
                square === checkedKing ? 'bg-[#d9a98c] shadow-[inset_0_0_0_max(2px,0.7cqw)_#9a3b28]'
                : square === selected ? `${dark ? 'bg-[#6f86a2]' : 'bg-[#e4d8b4]'} shadow-[inset_0_0_0_0.5cqw_#1f3c5c]`
                : lastSquares.includes(square) ? `${dark ? 'bg-[#6f86a2]' : 'bg-[#e4d8b4]'} shadow-[inset_0_0_0_0.5cqw_rgb(31_60_92/0.75)]`
                : dark ? 'bg-[#8ea2b8]' : 'bg-[#f6efe0]';
              return (
                <div role="gridcell" key={square} className="relative">
                  <button
                    type="button"
                    ref={(el) => { buttons.current[index] = el; }}
                    tabIndex={index === focus ? 0 : -1}
                    aria-label={describe(square)}
                    onClick={() => { setFocus(index); choose(square); }}
                    onKeyDown={(e) => onKeyDown(e, index)}
                    className={`relative flex h-full w-full items-center justify-center focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_3px_#1f3c5c,inset_0_0_0_5px_#f9f4e8] ${tint}`}
                  >
                    {piece && <PieceIcon type={piece.type} colour={piece.colour} className="h-[78%] w-[78%]" />}
                    {targets.has(square) && (
                      <span aria-hidden="true" className={`absolute rounded-full ${piece ? 'inset-[6%] border-[0.7cqw] border-[#1f3c5c]/75' : 'h-[3cqw] w-[3cqw] bg-[#1f3c5c]/75'}`} />
                    )}
                  </button>
                  {/* Outside the button, so that they are no part of its name */}
                  {col === 0 && <span aria-hidden="true" className={`${COORDINATE} left-[2px] top-[2px]`}>{squareName(square)[1]}</span>}
                  {row === 7 && <span aria-hidden="true" className={`${COORDINATE} bottom-px right-[2px]`}>{squareName(square)[0]}</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {pendingPromotion && (
        <div role="group" aria-label="Promote to" onKeyDown={(e) => e.key === 'Escape' && closePromotion(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && closePromotion(false)}
          // Safari and Firefox on macOS do not focus a clicked button: the blur would close this before the click
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-[10%] top-1/2 -translate-y-1/2 flex justify-center gap-2 rounded-xl border border-[#1f3c5c]/40 bg-[#f4ebde] p-3">
          {PROMOTIONS.map((type, i) => (
            <button key={type} type="button" autoFocus={i === 0} aria-label={PIECE_NAMES[type]}
              onClick={() => promote(pendingPromotion, type)}
              className="flex h-[13cqw] w-[13cqw] items-center justify-center rounded-lg border border-[#1f3c5c]/60 bg-[#f9f4e8] focus-visible:outline-2 focus-visible:outline-[#1f3c5c]">
              <PieceIcon type={type} colour={toMove} className="h-[78%] w-[78%]" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
