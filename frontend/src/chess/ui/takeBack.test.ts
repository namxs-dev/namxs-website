import { describe, expect, it } from 'vitest';
import { pliesToTakeBack } from './takeBack';

describe('pliesToTakeBack', () => {
  it.each([
    ['White, nothing played', 0, 'w', 'w', 0],
    ['White, engine has replied', 2, 'w', 'w', 2],
    ['White, no reply yet', 3, 'w', 'w', 1],
    ['Black, only the engine has moved', 1, 'w', 'b', 0],
    ['Black, nothing played', 0, 'w', 'b', 0],
    ['Black, no reply yet', 2, 'w', 'b', 1],
    ['Black, engine has replied', 3, 'w', 'b', 2],
    ['Black from a FEN with Black to move', 2, 'b', 'b', 2],
    ['White from a FEN with Black to move, engine only', 1, 'b', 'w', 0],
    ['White from a FEN with Black to move, no reply yet', 2, 'b', 'w', 1],
  ] as const)('%s', (_, plies, startSide, player, drop) => {
    expect(pliesToTakeBack(plies, startSide, player)).toBe(drop);
  });
});
