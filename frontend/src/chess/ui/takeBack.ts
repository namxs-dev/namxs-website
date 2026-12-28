import type { Colour } from './fen';

/**
 * How many plies to drop so that the player is to move again, before their last move: 2 once
 * the engine has replied, 1 if it has not, and 0 if the player has not moved.
 */
export function pliesToTakeBack(plies: number, startSide: Colour, player: Colour): number {
  const first = startSide === player ? 0 : 1; // Index of the player's first move
  if (plies <= first) return 0;
  return 1 + ((plies - 1 - first) % 2);
}
