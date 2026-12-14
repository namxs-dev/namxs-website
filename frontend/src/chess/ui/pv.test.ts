import { describe, expect, it } from 'vitest';
import { START_FEN } from '../protocol';
import { formatPv, PV_SUMMARY_MOVES, pvToSan } from './pv';

const RUY_LOPEZ = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5'];

describe('pvToSan', () => {
  it('names a legal line', () => {
    expect(pvToSan(START_FEN, RUY_LOPEZ)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']);
  });

  it('stops at the first illegal or unparseable move', () => {
    expect(pvToSan(START_FEN, ['e2e4', 'e2e4', 'e7e5'])).toEqual(['e4']); // White's pawn is gone, and it is Black's turn
    expect(pvToSan(START_FEN, ['e2e4', 'zz', 'e7e5'])).toEqual(['e4']);
    expect(pvToSan(START_FEN, ['g1g3'])).toEqual([]); // Not a knight move
    expect(pvToSan(START_FEN, ['a1a3'])).toEqual([]); // Path blocked
  });

  it('keeps no move when the first is not legal', () => {
    expect(pvToSan(START_FEN, ['e2e5', 'e7e5'])).toEqual([]);
    expect(pvToSan('not a fen', ['e2e4'])).toEqual([]);
  });

  it('caps the line', () => {
    expect(pvToSan(START_FEN, RUY_LOPEZ, 2)).toEqual(['e4', 'e5']);
    expect(pvToSan(START_FEN, RUY_LOPEZ, 0)).toEqual([]);
    const long = Array.from({ length: 6 }, () => ['g1f3', 'g8f6', 'f3g1', 'f6g8']).flat();
    expect(pvToSan(START_FEN, long)).toHaveLength(PV_SUMMARY_MOVES);
  });

  it('marks check and mate', () => {
    const scholar = ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7'];
    expect(pvToSan(START_FEN, scholar).slice(-1)).toEqual(['Qxf7#']);
    expect(pvToSan('4k3/P7/8/8/8/8/8/4K3 w - - 0 1', ['a7a8q'])).toEqual(['a8=Q+']);
  });

  it('requires a promotion piece exactly on the last rank', () => {
    expect(pvToSan('4k3/P7/8/8/8/8/8/4K3 w - - 0 1', ['a7a8'])).toEqual([]);
    expect(pvToSan(START_FEN, ['e2e4q'])).toEqual([]);
  });

  it('castles only with the right and a clear, safe path', () => {
    const fen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
    expect(pvToSan(fen, ['e1g1', 'e8c8'])).toEqual(['O-O', 'O-O-O']);
    expect(pvToSan('r3k2r/8/8/8/8/8/8/R3K2R w Qkq - 0 1', ['e1g1'])).toEqual([]);
    expect(pvToSan('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1', ['e1g1'])).toEqual([]); // f1 attacked
    // Moving a rook gives up its side's castling
    expect(pvToSan(fen, ['h1h2', 'a8a7', 'h2h1', 'a7a8', 'e1g1'])).toEqual(['Rh2', 'Ra7', 'Rh1', 'Ra8']);
  });

  it('takes en passant only on the square the last move allowed', () => {
    expect(pvToSan('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2', ['e5d6'])).toEqual(['exd6']);
    expect(pvToSan('4k3/8/8/3pP3/8/8/8/4K3 w - - 0 2', ['e5d6'])).toEqual([]);
    expect(pvToSan('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', ['d7d5', 'e5d6'])).toEqual(['d5', 'exd6']);
  });

  it('disambiguates between legal rivals only', () => {
    expect(pvToSan('4k3/8/8/8/8/8/8/1N2KN2 w - - 0 1', ['b1d2'])).toEqual(['Nbd2']);
    expect(pvToSan('4k3/8/8/8/8/8/8/1N1rKN2 w - - 0 1', ['f1d2'])).toEqual([]); // Leaves the king in check
    expect(pvToSan('4k3/4r3/8/8/8/8/4N3/1N2K3 w - - 0 1', ['b1c3'])).toEqual(['Nc3']); // e2 knight is pinned
  });
});

describe('formatPv', () => {
  it('numbers a line from White', () => {
    expect(formatPv(START_FEN, ['e4', 'e5', 'Nf3'])).toBe('1. e4 e5 2. Nf3');
  });

  it('numbers a line from Black with an ellipsis', () => {
    const fen = 'rnbqkb1r/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 3 12';
    expect(formatPv(fen, ['Nf6', 'Bg5', 'h6', 'Bh4'])).toBe('12… Nf6 13. Bg5 h6 14. Bh4');
  });

  it('is empty for no moves', () => {
    expect(formatPv(START_FEN, [])).toBe('');
  });
});
