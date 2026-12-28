import { parseBoard } from './ui/fen';

/**
 * Whether neither side can ever mate, so the game is drawn; the engine has no such rule.
 * True for bare kings, a single minor piece, or only bishops that all stand on one colour.
 */
export function isInsufficientMaterial(fen: string): boolean {
  const others = parseBoard(fen).flatMap((piece, square) =>
    piece && piece.type !== 'k' ? [{ type: piece.type, shade: (Math.floor(square / 8) + square) % 2 }] : [],
  );
  if (others.length <= 1) return others.every(({ type }) => type === 'b' || type === 'n');
  return others.every(({ type, shade }) => type === 'b' && shade === others[0]?.shade);
}
