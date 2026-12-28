import { describe, expect, it } from 'vitest';
import { START_FEN, type Position } from '../protocol';
import {
  fullmoveNumber,
  looksLikeFen,
  parseBoard,
  sideToMove,
  squareIndex,
  squareName,
  toSan,
} from './fen';

const position = (fen: string, legalMoves: string[] = [], extra: Partial<Position> = {}): Position => ({
  fen,
  legalMoves,
  status: 'ongoing',
  inCheck: false,
  ...extra,
});

describe('parseBoard', () => {
  it('places the start position from a1 upwards', () => {
    const board = parseBoard(START_FEN);
    expect(board).toHaveLength(64);
    expect(board[squareIndex('a1')]).toEqual({ colour: 'w', type: 'r' });
    expect(board[squareIndex('e1')]).toEqual({ colour: 'w', type: 'k' });
    expect(board[squareIndex('d8')]).toEqual({ colour: 'b', type: 'q' });
    expect(board[squareIndex('h8')]).toEqual({ colour: 'b', type: 'r' });
    expect(board.slice(8, 16).every((p) => p?.colour === 'w' && p.type === 'p')).toBe(true);
    expect(board.slice(48, 56).every((p) => p?.colour === 'b' && p.type === 'p')).toBe(true);
    expect(board.slice(16, 48).every((p) => p === null)).toBe(true);
  });

  it('leaves an empty rank empty and honours digit gaps', () => {
    const board = parseBoard('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    expect(board.slice(48, 56).every((p) => p === null)).toBe(true);
    expect(board[squareIndex('d5')]).toEqual({ colour: 'b', type: 'p' });
    expect(board[squareIndex('e5')]).toEqual({ colour: 'w', type: 'p' });
    expect(board.filter((p) => p !== null)).toHaveLength(4);
  });

  it.each(['', 'hello world', 'xyz/acd', 'x9z/-.!', '99999999/9'])('returns 64 empty squares for junk %j', (fen) => {
    const board = parseBoard(fen);
    expect(board).toHaveLength(64);
    expect(Object.keys(board)).toHaveLength(64);
    expect(board.every((p) => p === null)).toBe(true);
  });

  it('keeps piece letters found among junk on the board, not under a stray key', () => {
    const board = parseBoard('xyz/abc'); // The b is a black bishop on a7
    expect(Object.keys(board)).toHaveLength(64);
    expect(board[squareIndex('a7')]).toEqual({ colour: 'b', type: 'b' });
    expect(board.filter((p) => p !== null)).toHaveLength(1);
  });

  it('skips junk characters between pieces', () => {
    const board = parseBoard('4k3/8/8/8/8/8/8/R?x3K3 w - - 0 1');
    expect(board[squareIndex('a1')]).toEqual({ colour: 'w', type: 'r' });
    expect(board[squareIndex('e1')]).toEqual({ colour: 'w', type: 'k' });
  });

  it('never writes past file h or rank 8', () => {
    const board = parseBoard('rnbqkbnrQQQQ/8/8/8/8/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1');
    expect(board).toHaveLength(64);
    expect(Object.keys(board)).toHaveLength(64);
    expect(board[squareIndex('h8')]).toEqual({ colour: 'b', type: 'r' });
    expect(board.filter((p) => p !== null)).toHaveLength(8); // Ranks 9 and up are ignored
  });
});

describe('FEN fields', () => {
  it.each([
    [START_FEN, 'w', 1],
    ['rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1', 'b', 1],
    ['4k3/8/8/8/8/8/8/4K3 b - - 12 42', 'b', 42],
    ['4k3/8/8/8/8/8/8/4K3', 'w', 1],
  ] as const)('%s: side %s, move %i', (fen, side, move) => {
    expect(sideToMove(fen)).toBe(side);
    expect(fullmoveNumber(fen)).toBe(move);
  });
});

describe('squareIndex / squareName', () => {
  it('round-trips all 64 squares', () => {
    for (let i = 0; i < 64; i += 1) expect(squareIndex(squareName(i))).toBe(i);
  });

  it.each([
    [0, 'a1'],
    [7, 'h1'],
    [28, 'e4'],
    [63, 'h8'],
  ] as const)('%i is %s', (index, name) => {
    expect(squareName(index)).toBe(name);
  });
});

describe('looksLikeFen', () => {
  it.each([
    START_FEN,
    'r3k2r/8/8/8/8/8/8/R3K2R b Kq - 3 20',
    'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2',
    '4k3/8/8/8/8/8/8/4K3 w', // trailing fields are optional
  ])('accepts %s', (fen) => {
    expect(looksLikeFen(fen)).toBe(true);
  });

  it.each([
    '',
    'not a fen at all',
    'rnbqkbnr/pppppppp/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // 7 ranks
    'rnbqkbnr/pppppppp/9/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // bad digit
    '44/8/8/8/8/8/8/4K3 w - - 0 1', // adjacent digits
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQK11R w KQkq - 0 1', // adjacent digits
    'rnbqkbnr/ppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // 7 files
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR x KQkq - 0 1', // side
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w qk - 0 1', // castling order
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq e4 0 1', // en passant rank
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 extra', // 7 fields
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - x 1', // counter
  ])('rejects %j', (fen) => {
    expect(looksLikeFen(fen)).toBe(false);
  });

  it('allows counters of at most four digits', () => {
    expect(looksLikeFen('4k3/8/8/8/8/8/8/4K3 w - - 9999 9999')).toBe(true);
    expect(looksLikeFen('4k3/8/8/8/8/8/8/4K3 w - - 10000 1')).toBe(false);
    expect(looksLikeFen('4k3/8/8/8/8/8/8/4K3 w - - 0 10000')).toBe(false);
  });

  it('rejects text above 100 characters, however well formed', () => {
    const padded = (length: number) => START_FEN.replace(' w ', `${' '.repeat(length - START_FEN.length + 1)}w `);
    expect(looksLikeFen(padded(100))).toBe(true);
    expect(looksLikeFen(padded(101))).toBe(false);
  });
});

describe('toSan', () => {
  const start = position(START_FEN, ['e2e4', 'g1f3', 'f2f3', 'g2g3']);

  it.each([
    [start, 'e2e4', 'e4'],
    [start, 'g1f3', 'Nf3'], // the f2 pawn also reaches f3 but is not a rival knight
    [position('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2'), 'e4d5', 'exd5'],
    [position('4k3/8/8/3p4/8/8/8/3QK3 w - - 0 1'), 'd1d5', 'Qxd5'],
    [position('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2'), 'e5d6', 'exd6'], // en passant
    [position('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'), 'e1g1', 'O-O'],
    [position('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'), 'e1c1', 'O-O-O'],
    [position('r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1'), 'e8g8', 'O-O'],
    [position('r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1'), 'e8c8', 'O-O-O'],
    [position('k7/4P3/8/8/8/8/8/7K w - - 0 1'), 'e7e8q', 'e8=Q'],
    [position('k2r4/4P3/8/8/8/8/8/7K w - - 0 1'), 'e7d8n', 'exd8=N'],
  ])('%#: %s -> %s', (before, uci, san) => {
    expect(toSan(before, uci)).toBe(san);
  });

  it('returns the UCI string when the origin square is empty', () => {
    expect(toSan(start, 'e4e5')).toBe('e4e5');
  });

  it('adds + for check and # for mate only when the resulting position is given', () => {
    const foolsMate = position('rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', ['d8h4']);
    const mated = position('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3', [], {
      status: 'checkmate',
      inCheck: true,
    });
    expect(toSan(foolsMate, 'd8h4')).toBe('Qh4');
    expect(toSan(foolsMate, 'd8h4', mated)).toBe('Qh4#');
    expect(toSan(foolsMate, 'd8h4', { ...mated, status: 'ongoing' })).toBe('Qh4+');

    const castleCheck = position('5k2/8/8/8/8/8/8/4K2R w K - 0 1', ['e1g1']);
    const afterCastle = position('5k2/8/8/8/8/8/8/5RK1 b - - 1 1', [], { inCheck: true });
    expect(toSan(castleCheck, 'e1g1', afterCastle)).toBe('O-O+');
  });

  describe('disambiguation', () => {
    it('uses the file when the rivals are on other files', () => {
      const knights = position('4k3/8/8/8/8/8/8/1N2KN2 w - - 0 1', ['b1d2', 'f1d2', 'b1c3']);
      expect(toSan(knights, 'b1d2')).toBe('Nbd2');
      expect(toSan(knights, 'f1d2')).toBe('Nfd2');
      expect(toSan(knights, 'b1c3')).toBe('Nc3');
    });

    it('uses the rank when the rivals share the file', () => {
      const rooks = position('4k3/8/8/R7/8/8/8/R3K3 w - - 0 1', ['a1a3', 'a5a3']);
      expect(toSan(rooks, 'a1a3')).toBe('R1a3');
      expect(toSan(rooks, 'a5a3')).toBe('R5a3');
    });

    it('uses the full square when rivals share both file and rank', () => {
      const queens = position('6k1/8/8/8/8/Q7/8/Q1Q3K1 w - - 0 1', ['a1c3', 'a3c3', 'c1c3']);
      expect(toSan(queens, 'a1c3')).toBe('Qa1c3');
      expect(toSan(queens, 'a3c3')).toBe('Q3c3');
      expect(toSan(queens, 'c1c3')).toBe('Qcc3');
    });
  });
});
