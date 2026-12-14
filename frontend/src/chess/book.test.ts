import { describe, expect, it } from 'vitest';
import { BOOK, bookMove, openingName } from './book';

const plies = (moves: string) => moves.split(' ');
const NAJDORF = plies('e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3 e7e5');

describe('BOOK data', () => {
  it('has well-formed lines of 6 to 12 UCI moves', () => {
    for (const { name, moves } of BOOK) {
      expect(name.trim(), moves).not.toBe('');
      const list = plies(moves);
      expect(list.length, name).toBeGreaterThanOrEqual(6);
      expect(list.length, name).toBeLessThanOrEqual(12);
      for (const move of list) expect(move, name).toMatch(/^[a-h][1-8][a-h][1-8][qrbn]?$/);
    }
  });

  it('has no duplicate lines or names, and sane first moves', () => {
    expect(new Set(BOOK.map((line) => line.moves)).size).toBe(BOOK.length);
    expect(new Set(BOOK.map((line) => line.name)).size).toBe(BOOK.length);
    const firsts = new Set(BOOK.map((line) => plies(line.moves)[0]));
    for (const first of firsts) expect(['e2e4', 'd2d4', 'c2c4', 'g1f3', 'f2f4']).toContain(first);
  });
});

describe('bookMove', () => {
  it('weights first moves by how many lines start with them', () => {
    const picks = Array.from({ length: BOOK.length }, (_, i) => bookMove([], () => i / BOOK.length)?.move);
    const e4Lines = BOOK.filter((line) => line.moves.startsWith('e2e4 ')).length;
    expect(picks.filter((move) => move === 'e2e4')).toHaveLength(e4Lines);
  });

  it('is deterministic for a given random value, including the edges', () => {
    expect(bookMove([], () => 0)).toEqual(bookMove([], () => 0));
    expect(bookMove([], () => 0)?.move).toBe('e2e4');
    expect(bookMove([], () => 0.999999)?.move).toBe('f2f4'); // Bird's Opening is the last line
    expect(bookMove([], () => 1)?.move).toBe('f2f4'); // Clamped, never out of range
    expect(bookMove([], () => -0.5)?.move).toBe('e2e4');
    expect(bookMove([], () => NaN)?.move).toBe('e2e4');
  });

  it('continues a line from the middle, with the name of the position after the move', () => {
    expect(bookMove(NAJDORF.slice(0, 9), () => 0)).toEqual({ move: 'a7a6', name: 'Sicilian Defence: Najdorf Variation' });
    expect(bookMove(NAJDORF.slice(0, 9), () => 0.99)?.move).toBe('e7e6'); // Scheveningen, the third
    expect(bookMove([], () => 0)?.name).toBeNull(); // 1.e4 alone names no opening
  });

  it('returns null at the end of a line and for histories out of book', () => {
    expect(bookMove(NAJDORF)).toBeNull();
    expect(bookMove(['a2a3'])).toBeNull();
    expect(bookMove(['e2e4', 'c7c5', 'b2b4'])).toBeNull();
  });
});

describe('openingName', () => {
  it('is null before a name is settled', () => {
    expect(openingName([])).toBeNull();
    expect(openingName(['e2e4'])).toBeNull(); // Many families start 1.e4
    expect(openingName(['a2a3'])).toBeNull();
    expect(openingName(['d2d4', 'e7e6'])).toBeNull(); // Not yet the Dutch
  });

  it('names the family, then the variation once only one line remains', () => {
    expect(openingName(plies('e2e4 c7c5'))).toBe('Sicilian Defence');
    expect(openingName(NAJDORF.slice(0, 9))).toBe('Sicilian Defence');
    expect(openingName(NAJDORF.slice(0, 10))).toBe('Sicilian Defence: Najdorf Variation');
    expect(openingName(NAJDORF)).toBe('Sicilian Defence: Najdorf Variation'); // The whole line
    expect(openingName(plies('e2e4 e7e5 f2f4'))).toBe("King's Gambit");
    expect(openingName(plies('e2e4 e7e5 f2f4 e5f4'))).toBe("King's Gambit: Accepted");
  });

  it('keeps the last known name after the game leaves the book', () => {
    expect(openingName([...NAJDORF, 'f2f3', 'f8e7'])).toBe('Sicilian Defence: Najdorf Variation');
    expect(openingName(plies('e2e4 c7c5 b2b4 c5b4'))).toBe('Sicilian Defence');
  });
});
