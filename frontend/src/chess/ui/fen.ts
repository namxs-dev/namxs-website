import type { Position } from '../protocol';

// Just enough FEN and move notation to draw the board; the engine decides legality.

export type Colour = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export interface Piece {
  colour: Colour;
  type: PieceType;
}

/** Index 0 is a1, 7 is h1, 63 is h8. */
export type BoardSquares = (Piece | null)[];

export const PIECE_NAMES: Record<PieceType, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};
export const COLOUR_NAMES: Record<Colour, string> = { w: 'White', b: 'Black' };

/** No real position needs more; longer text never reaches the engine. */
export const MAX_FEN_LENGTH = 100;

const FILES = 'abcdefgh';
const PIECE_TYPES: readonly string[] = ['p', 'n', 'b', 'r', 'q', 'k'];

const isPieceType = (value: string): value is PieceType => PIECE_TYPES.includes(value);

export function parseBoard(fen: string): BoardSquares {
  const squares: BoardSquares = Array.from({ length: 64 }, () => null);
  const ranks = fen.split(' ')[0]?.split('/') ?? [];
  // Junk is skipped and nothing lands past file h or rank 8, so the array stays 64 long
  ranks.slice(0, 8).forEach((row, i) => {
    let file = 0;
    for (const char of row) {
      if (file >= 8) break;
      const lower = char.toLowerCase();
      if (isPieceType(lower)) {
        squares[(7 - i) * 8 + file] = { colour: char === lower ? 'b' : 'w', type: lower };
        file += 1;
      } else if (/^[1-8]$/.test(char)) {
        file += Number(char);
      }
    }
  });
  return squares;
}

/** A cheap shape check, so an obviously bad FEN never interrupts the game. The engine checks the rest. */
export function looksLikeFen(fen: string): boolean {
  if (fen.length > MAX_FEN_LENGTH) return false;
  const [board = '', side, castling = '-', enPassant = '-', ...counters] = fen.split(/\s+/);
  const ranks = board.split('/');
  const rankOk = (rank: string) =>
    /^[pnbrqkPNBRQK1-8]+$/.test(rank) &&
    !/\d\d/.test(rank) &&
    [...rank].reduce((files, c) => files + (/\d/.test(c) ? Number(c) : 1), 0) === 8;
  return (
    ranks.length === 8 &&
    ranks.every(rankOk) &&
    (side === 'w' || side === 'b') &&
    /^(-|K?Q?k?q?)$/.test(castling) &&
    castling !== '' &&
    /^(-|[a-h][36])$/.test(enPassant) &&
    counters.length <= 2 &&
    counters.every((n) => /^\d{1,4}$/.test(n)) // The engine reads at most four digits
  );
}

export const sideToMove = (fen: string): Colour => (fen.split(' ')[1] === 'b' ? 'b' : 'w');
export const fullmoveNumber = (fen: string): number => Number(fen.split(' ')[5]) || 1;
export const squareName = (index: number): string => `${FILES[index % 8]}${Math.floor(index / 8) + 1}`;
export const squareIndex = (name: string): number =>
  FILES.indexOf(name[0] ?? '') + (Number(name[1]) - 1) * 8;

/**
 * Standard algebraic notation of `uci`, played from `before` and leading to `after`.
 * Without `after` (a move not played yet) there is no check or mate suffix.
 */
export function toSan(before: Position, uci: string, after?: Position): string {
  const board = parseBoard(before.fen);
  const from = squareIndex(uci.slice(0, 2));
  const to = uci.slice(2, 4);
  const piece = board[from];
  if (!piece) return uci;

  const suffix = after?.status === 'checkmate' ? '#' : after?.inCheck ? '+' : '';
  const fileFrom = from % 8;
  const fileTo = squareIndex(to) % 8;
  if (piece.type === 'k' && Math.abs(fileTo - fileFrom) === 2) {
    return (fileTo > fileFrom ? 'O-O' : 'O-O-O') + suffix;
  }

  const capture = board[squareIndex(to)] !== null || (piece.type === 'p' && fileTo !== fileFrom);
  if (piece.type === 'p') {
    const promotion = uci[4] ? `=${uci[4].toUpperCase()}` : '';
    return `${capture ? `${FILES[fileFrom]}x` : ''}${to}${promotion}${suffix}`;
  }

  // Another piece of the same kind that can reach the same square
  const rivals = before.legalMoves
    .filter((m) => m.slice(2, 4) === to && m.slice(0, 2) !== uci.slice(0, 2))
    .map((m) => squareIndex(m.slice(0, 2)))
    .filter((square) => board[square]?.type === piece.type);
  let origin = '';
  if (rivals.length > 0) {
    const name = squareName(from);
    if (rivals.every((square) => square % 8 !== fileFrom)) origin = name[0] ?? '';
    else if (rivals.every((square) => Math.floor(square / 8) !== Math.floor(from / 8))) origin = name[1] ?? '';
    else origin = name;
  }
  return `${piece.type.toUpperCase()}${origin}${capture ? 'x' : ''}${to}${suffix}`;
}
