import { describe, expect, it } from 'vitest';
import { isInsufficientMaterial } from './material';
import { START_FEN } from './protocol';

describe('isInsufficientMaterial', () => {
  it.each([
    ['king v king', '4k3/8/8/8/8/8/8/4K3 w - - 0 1'],
    ['king and bishop v king', '4k3/8/8/8/8/8/8/2B1K3 w - - 0 1'],
    ['king and knight v king', '4k3/8/8/8/8/8/8/1N2K3 b - - 0 1'],
    ['king v king and knight', '1n2k3/8/8/8/8/8/8/4K3 w - - 0 1'],
    ['bishops of one colour, one each', '4kb2/8/8/8/8/8/8/2B1K3 w - - 0 1'],
    ['two bishops of one colour', '4k3/8/8/8/8/4B3/8/2B1K3 w - - 0 1'],
  ])('draws %s', (_, fen) => {
    expect(isInsufficientMaterial(fen)).toBe(true);
  });

  it.each([
    ['the start position', START_FEN],
    ['a lone pawn', '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'],
    ['a lone rook', '4k3/8/8/8/8/8/8/R3K3 w - - 0 1'],
    ['a lone queen', '3qk3/8/8/8/8/8/8/4K3 w - - 0 1'],
    ['two knights v king', '4k3/8/8/8/8/8/8/1N2K1N1 w - - 0 1'],
    ['knight v knight', '1n2k3/8/8/8/8/8/8/1N2K3 w - - 0 1'],
    ['bishop v knight', '1n2k3/8/8/8/8/8/8/2B1K3 w - - 0 1'],
    ['opposite-coloured bishops', '2b1k3/8/8/8/8/8/8/2B1K3 w - - 0 1'],
    ['two bishops of both colours', '4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1'],
  ])('plays on with %s', (_, fen) => {
    expect(isInsufficientMaterial(fen)).toBe(false);
  });
});
