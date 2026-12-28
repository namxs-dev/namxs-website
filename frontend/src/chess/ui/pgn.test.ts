import { describe, expect, it } from 'vitest';
import { START_FEN, type GameStatus, type Position } from '../protocol';
import { ENGINE_NAME, pgnResult, playerNames, toPgn, type PgnGame } from './pgn';

const DATE = new Date(2026, 0, 5); // Local time, as the Date tag is
const sans = (...moves: string[]) => moves.map((san) => ({ san }));
const game = (extra: Partial<PgnGame> = {}): PgnGame => ({
  startFen: START_FEN,
  history: [],
  result: '*',
  opening: null,
  date: DATE,
  ...playerNames('w'),
  ...extra,
});
const at = (fen: string, status: GameStatus): Position => ({ fen, legalMoves: [], status, inCheck: false });
const parts = (pgn: string) => {
  const [tags = '', moves = ''] = pgn.split('\n\n');
  return { tags: tags.split('\n'), moves: moves.trimEnd() };
};

describe('toPgn', () => {
  it('writes the Seven Tag Roster in order, then the movetext', () => {
    const pgn = toPgn(game({ history: sans('e4', 'e5', 'Nf3'), result: '*' }));
    expect(parts(pgn).tags).toEqual([
      '[Event "Casual game"]',
      '[Site "namxz"]',
      '[Date "2026.01.05"]',
      '[Round "-"]',
      '[White "You"]',
      `[Black "${ENGINE_NAME}"]`,
      '[Result "*"]',
    ]);
    expect(parts(pgn).moves).toBe('1. e4 e5 2. Nf3 *');
    expect(pgn.endsWith('\n')).toBe(true);
  });

  it('writes only the result for a game without moves', () => {
    expect(parts(toPgn(game())).moves).toBe('*');
  });

  it('sets up a FEN start and numbers a first Black move with an ellipsis', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 3 12';
    const { tags, moves } = parts(toPgn(game({ startFen: fen, history: sans('Nf6', 'Nc3', 'Bc5') })));
    expect(tags.slice(7)).toEqual(['[SetUp "1"]', `[FEN "${fen}"]`]);
    expect(moves).toBe('12... Nf6 13. Nc3 Bc5 *');
  });

  it('adds the Opening tag only when the opening is known', () => {
    expect(toPgn(game({ opening: 'Italian Game' }))).toContain('\n[Opening "Italian Game"]\n');
    expect(toPgn(game())).not.toContain('[Opening');
  });

  it('escapes backslashes and quotes in tag values', () => {
    expect(toPgn(game({ opening: 'A "B" \\ C' }))).toContain('[Opening "A \\"B\\" \\\\ C"]');
  });

  it('wraps movetext at 80 characters without splitting tokens', () => {
    const history = sans(...Array.from({ length: 120 }, (_, i) => (i % 2 ? 'Nxe5+' : 'Qxd8#')));
    const { moves } = parts(toPgn(game({ history, result: '1/2-1/2' })));
    const lines = moves.split('\n');
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.every((line) => line.length <= 80 && line === line.trim())).toBe(true);
    expect(lines.join(' ').split(' ')).toHaveLength(60 + 120 + 1);
    expect(lines.join(' ').split(' ').at(-1)).toBe('1/2-1/2');
  });

  it('names the engine as White when the visitor plays Black', () => {
    expect(playerNames('b')).toEqual({ white: ENGINE_NAME, black: 'You' });
  });
});

describe('pgnResult', () => {
  it('gives the win to the side not to move after checkmate', () => {
    expect(pgnResult(at('8/8/8/8/8/8/8/8 b - - 0 1', 'checkmate'))).toBe('1-0');
    expect(pgnResult(at('8/8/8/8/8/8/8/8 w - - 0 1', 'checkmate'))).toBe('0-1');
  });

  it('draws on stalemate, repetition and the fifty-move rule', () => {
    for (const status of ['stalemate', 'draw-repetition', 'draw-fifty-moves', 'draw-insufficient-material'] as const) {
      expect(pgnResult(at(START_FEN, status))).toBe('1/2-1/2');
    }
  });

  it('is * while the game goes on', () => {
    expect(pgnResult(at(START_FEN, 'ongoing'))).toBe('*');
  });

  it('ends the movetext with a decided result', () => {
    expect(parts(toPgn(game({ history: sans('f3', 'e5', 'g4', 'Qh4#'), result: '0-1' }))).moves).toBe('1. f3 e5 2. g4 Qh4# 0-1');
  });
});
