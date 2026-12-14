import type { Position } from '../protocol';
import { fullmoveNumber, parseBoard, sideToMove, squareIndex, squareName, toSan } from './fen';
import type { BoardSquares, Colour, PieceType } from './fen';

// Replays a principal variation just far enough to name its moves. The engine already
// played these moves in its search; the checks here only stop a stale or corrupt line.

/** Moves of a line shown in the summary, and in the search log. */
export const PV_SUMMARY_MOVES = 8;
export const PV_LOG_MOVES = 5;

interface State {
  board: BoardSquares;
  side: Colour;
  castling: string;
  ep: number; // En passant target square, or -1
}

const UCI = /^[a-h][1-8][a-h][1-8][nbrq]?$/;
const other = (c: Colour): Colour => (c === 'w' ? 'b' : 'w');

/** Whether the piece on `from` can move to (or, with `attack`, attacks) `to`, by geometry alone. */
function reaches(board: BoardSquares, from: number, to: number, ep: number, attack = false): boolean {
  const piece = board[from];
  const target = board[to];
  if (!piece || from === to || target?.colour === piece.colour) return false;
  const df = (to % 8) - (from % 8);
  const dr = Math.floor(to / 8) - Math.floor(from / 8);
  if (piece.type === 'n') return Math.abs(df * dr) === 2;
  if (piece.type === 'k') return Math.max(Math.abs(df), Math.abs(dr)) === 1;
  if (piece.type === 'p') {
    const dir = piece.colour === 'w' ? 1 : -1;
    if (Math.abs(df) === 1 && dr === dir) return attack || target !== null || to === ep;
    if (attack || df !== 0 || target) return false;
    const home = piece.colour === 'w' ? 1 : 6;
    return dr === dir || (dr === 2 * dir && Math.floor(from / 8) === home && !board[from + 8 * dir]);
  }
  const straight = df === 0 || dr === 0;
  const diagonal = Math.abs(df) === Math.abs(dr);
  if (!(piece.type === 'r' ? straight : piece.type === 'b' ? diagonal : straight || diagonal)) return false;
  const step = Math.sign(dr) * 8 + Math.sign(df);
  for (let sq = from + step; sq !== to; sq += step) if (board[sq]) return false;
  return true;
}

const attacked = (board: BoardSquares, sq: number, by: Colour) =>
  board.some((p, from) => p?.colour === by && reaches(board, from, sq, -1, true));

/** Whether `colour`'s king is attacked; a board without that king never is. */
function inCheck(board: BoardSquares, colour: Colour): boolean {
  const king = board.findIndex((p) => p?.colour === colour && p.type === 'k');
  return king >= 0 && attacked(board, king, other(colour));
}

/** The position after a move, or null if the move is not legal there. */
function play(s: State, from: number, to: number, promo?: string): State | null {
  const piece = s.board[from];
  if (!piece || piece.colour !== s.side) return null;
  const lastRank = piece.type === 'p' && (to < 8 || to >= 56);
  if (lastRank !== Boolean(promo)) return null;
  const board = [...s.board];
  const castle = piece.type === 'k' && Math.abs(to - from) === 2;
  if (castle) {
    const kingSide = to > from;
    const right = kingSide ? 'K' : 'Q';
    const rook = kingSide ? from + 3 : from - 4;
    const home = piece.colour === 'w' ? 4 : 60;
    const between = kingSide ? [from + 1, from + 2] : [from - 1, from - 2, from - 3];
    if (from !== home || !s.castling.includes(piece.colour === 'w' ? right : right.toLowerCase())) return null;
    if (board[rook]?.type !== 'r' || between.some((sq) => board[sq])) return null;
    if (inCheck(board, s.side) || attacked(board, (from + to) / 2, other(s.side))) return null;
    board[(from + to) / 2] = board[rook] ?? null;
    board[rook] = null;
  } else if (!reaches(board, from, to, s.ep)) {
    return null;
  }
  if (piece.type === 'p' && to === s.ep && from % 8 !== to % 8) board[to - (piece.colour === 'w' ? 8 : -8)] = null;
  board[to] = promo ? { colour: piece.colour, type: promo as PieceType } : piece;
  board[from] = null;
  if (inCheck(board, s.side)) return null;
  const touched = (sq: number) => from === sq || to === sq;
  const lost = [[4, 'KQ'], [7, 'K'], [0, 'Q'], [60, 'kq'], [63, 'k'], [56, 'q']] as const;
  const castling = lost.reduce((rights, [sq, gone]) => (touched(sq) ? rights.replace(new RegExp(`[${gone}]`, 'g'), '') : rights), s.castling);
  const ep = piece.type === 'p' && Math.abs(to - from) === 16 ? (from + to) / 2 : -1;
  return { board, side: other(s.side), castling, ep };
}

/** Piece placement in FEN, which is all toSan reads from a position's FEN. */
const placement = (board: BoardSquares) =>
  Array.from({ length: 8 }, (_, r) =>
    board.slice((7 - r) * 8, (8 - r) * 8)
      .map((p) => (p ? (p.colour === 'w' ? p.type.toUpperCase() : p.type) : '1'))
      .join('')
      .replace(/1+/g, (run) => String(run.length)),
  ).join('/');

/** Legal moves of the side to move to `to`, or to anywhere; enough for disambiguation and mate. */
function movesTo(s: State, to?: number): string[] {
  const moves: string[] = [];
  s.board.forEach((p, from) => {
    if (p?.colour !== s.side) return;
    for (const sq of to === undefined ? s.board.keys() : [to]) {
      const promo = p.type === 'p' && (sq < 8 || sq >= 56) ? 'q' : undefined;
      if (play(s, from, sq, promo)) moves.push(squareName(from) + squareName(sq));
    }
  });
  return moves;
}

/**
 * The first `maxMoves` moves of `pv`, in SAN, played from `fen`. Stops at the first move
 * that does not parse or is not legal, so a bad line is cut short rather than thrown.
 */
export function pvToSan(fen: string, pv: readonly string[], maxMoves = PV_SUMMARY_MOVES): string[] {
  const [, , castling = '-', ep = '-'] = fen.split(/\s+/);
  let s: State = { board: parseBoard(fen), side: sideToMove(fen), castling, ep: /^[a-h][36]$/.test(ep) ? squareIndex(ep) : -1 };
  const sans: string[] = [];
  try {
    for (const uci of pv.slice(0, Math.max(0, maxMoves))) {
      if (!UCI.test(uci)) break;
      const to = squareIndex(uci.slice(2, 4));
      const next = play(s, squareIndex(uci.slice(0, 2)), to, uci[4]);
      if (!next) break;
      const check = inCheck(next.board, next.side);
      const mate = check && movesTo(next).length === 0;
      const before: Position = { fen: placement(s.board), legalMoves: movesTo(s, to), status: 'ongoing', inCheck: false };
      sans.push(toSan(before, uci, { fen: '', legalMoves: [], status: mate ? 'checkmate' : 'ongoing', inCheck: check }));
      s = next;
    }
  } catch {
    // Never expected; the moves named so far still stand
  }
  return sans;
}

/** Numbered notation from `fen`'s move number and side, e.g. "12… Nf6 13. Bg5 h6". */
export function formatPv(fen: string, sans: readonly string[]): string {
  let number = fullmoveNumber(fen);
  let white = sideToMove(fen) === 'w';
  return sans
    .map((san, i) => {
      const text = white ? `${number}. ${san}` : i === 0 ? `${number}… ${san}` : san;
      if (!white) number += 1;
      white = !white;
      return text;
    })
    .join(' ');
}
