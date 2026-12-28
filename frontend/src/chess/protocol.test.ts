import { describe, expect, it } from 'vitest';
import {
  MAX_DEPTH,
  MAX_PV_LENGTH,
  MAX_TIME_MS,
  START_FEN,
  isDepth,
  isResponse,
  isTimeMs,
  isUciMove,
  parsePv,
  parseRequest,
} from './protocol';

describe('isDepth / isTimeMs', () => {
  it.each([1, 12, MAX_DEPTH])('depth %j is valid', (value) => expect(isDepth(value)).toBe(true));
  it.each([0, MAX_DEPTH + 1, 2.5, -1, NaN, '5', null])('depth %j is invalid', (value) =>
    expect(isDepth(value)).toBe(false),
  );
  it.each([1, 1500, MAX_TIME_MS])('timeMs %j is valid', (value) => expect(isTimeMs(value)).toBe(true));
  it.each([0, MAX_TIME_MS + 1, 99.9, Infinity, '1000', undefined])('timeMs %j is invalid', (value) =>
    expect(isTimeMs(value)).toBe(false),
  );
});

describe('parseRequest', () => {
  it.each([
    [{ type: 'init' }],
    [{ type: 'newGame' }],
    [{ type: 'setPosition', fen: START_FEN, moves: ['e2e4', 'e7e5'] }],
    [{ type: 'setPosition', fen: START_FEN, moves: [] }],
    [{ type: 'applyMove', move: 'e7e8q' }],
    [{ type: 'search', depth: 8, timeMs: 2000 }],
  ])('accepts %j', (command) => {
    expect(parseRequest({ requestId: 7, ...command })).toEqual({ requestId: 7, command });
  });

  it('drops unknown fields from the command', () => {
    expect(parseRequest({ requestId: 1, type: 'init', extra: true }).command).toEqual({ type: 'init' });
  });

  it.each([null, undefined, 'init', 42, { type: 'init' }, { requestId: '1', type: 'init' }])(
    'gives requestId -1 without a numeric id: %j',
    (data) => {
      expect(parseRequest(data)).toEqual({ requestId: -1, command: null });
    },
  );

  it.each([
    { type: 'unknown' },
    {},
    { type: 'setPosition', fen: START_FEN },
    { type: 'setPosition', fen: 42, moves: [] },
    { type: 'setPosition', fen: START_FEN, moves: ['e2e4', 5] },
    { type: 'setPosition', fen: START_FEN, moves: 'e2e4' },
    { type: 'applyMove' },
    { type: 'applyMove', move: ['e2e4'] },
    { type: 'search', depth: 0, timeMs: 1000 },
    { type: 'search', depth: 65, timeMs: 1000 },
    { type: 'search', depth: 4.5, timeMs: 1000 },
    { type: 'search', depth: 4, timeMs: 0 },
    { type: 'search', depth: 4, timeMs: MAX_TIME_MS + 1 },
    { type: 'search', depth: 4 },
  ])('keeps the id but rejects malformed %j', (command) => {
    expect(parseRequest({ requestId: 3, ...command })).toEqual({ requestId: 3, command: null });
  });
});

describe('isResponse', () => {
  const position = { fen: START_FEN, legalMoves: ['e2e4'], status: 'ongoing', inCheck: false };
  const line = {
    depth: 5,
    bestMove: 'e2e4',
    pv: ['e2e4', 'e7e5', 'g1f3'],
    score: { kind: 'centipawns', whiteCentipawns: 30 },
    nodes: 12345,
    elapsedMs: 40,
    nodesPerSecond: null,
  };

  it.each([
    { type: 'ready' },
    { type: 'position', position },
    { type: 'position', position: { ...position, status: 'checkmate', inCheck: true, legalMoves: [] } },
    { type: 'searchProgress', line },
    { type: 'searchProgress', line: { ...line, pv: ['e2e4'] } },
    { type: 'searchProgress', line: { ...line, bestMove: 'e7e8q', pv: ['e7e8q', 'a7b8n'] } },
    { type: 'searchProgress', line: { ...line, bestMove: 'g1f3', pv: Array<string>(MAX_PV_LENGTH).fill('g1f3') } },
    { type: 'searchResult', line: { ...line, score: { kind: 'mate', whiteMateIn: -3 }, nodesPerSecond: 9000 } },
    { type: 'error', code: 'illegal-move', message: 'nope', fatal: false },
    { type: 'error', code: 'engine-fault', message: '', fatal: true },
  ])('accepts %j', (reply) => {
    expect(isResponse({ requestId: 1, ...reply })).toBe(true);
  });

  it.each([
    null,
    'ready',
    { type: 'ready' },
    { requestId: '1', type: 'ready' },
    { requestId: 1, type: 'bogus' },
    { requestId: 1, type: 'position' },
    { requestId: 1, type: 'position', position: { ...position, status: 'won' } },
    { requestId: 1, type: 'position', position: { ...position, legalMoves: [1] } },
    { requestId: 1, type: 'position', position: { ...position, inCheck: 'no' } },
    { requestId: 1, type: 'searchResult', line: { ...line, bestMove: null } },
    { requestId: 1, type: 'searchResult', line: { ...line, nodes: '12' } },
    { requestId: 1, type: 'searchResult', line: { ...line, pv: undefined } },
    { requestId: 1, type: 'searchResult', line: { ...line, pv: 'e2e4 e7e5' } },
    { requestId: 1, type: 'searchResult', line: { ...line, pv: [] } },
    { requestId: 1, type: 'searchResult', line: { ...line, pv: ['e2e4', 7] } },
    { requestId: 1, type: 'searchResult', line: { ...line, pv: ['e2e4', 'e9e5'] } },
    { requestId: 1, type: 'searchResult', line: { ...line, pv: ['e2e4', 'Nf3'] } },
    { requestId: 1, type: 'searchResult', line: { ...line, pv: ['e7e5', 'e2e4'] } },
    { requestId: 1, type: 'searchResult', line: { ...line, pv: Array<string>(MAX_PV_LENGTH + 1).fill('g1f3') } },
    { requestId: 1, type: 'searchResult', line: { ...line, nodesPerSecond: undefined } },
    { requestId: 1, type: 'searchResult', line: { ...line, score: { kind: 'mate', whiteCentipawns: 3 } } },
    { requestId: 1, type: 'searchProgress', line: { ...line, score: null } },
    { requestId: 1, type: 'error', code: 'oops', message: 'x', fatal: false },
    { requestId: 1, type: 'error', code: 'timeout', message: 'x' },
  ])('rejects %j', (data) => {
    expect(isResponse(data)).toBe(false);
  });
});

describe('isUciMove', () => {
  it.each(['e2e4', 'a7a8q', 'h2h1n', 'e1g1'])('%j is UCI-shaped', (move) => expect(isUciMove(move)).toBe(true));
  it.each(['', 'e2', 'e2e4e', 'e7e8k', 'i2i4', 'e0e1', 'E2E4', ' e2e4', 'Nf3', 42, null])(
    '%j is not',
    (move) => expect(isUciMove(move)).toBe(false),
  );
});

describe('parsePv', () => {
  it('splits on any whitespace and drops empties', () => {
    expect(parsePv(' e2e4  e7e5\tg1f3\n', 'e2e4')).toEqual(['e2e4', 'e7e5', 'g1f3']);
  });

  it('keeps a lone best move', () => {
    expect(parsePv('e2e4', 'e2e4')).toEqual(['e2e4']);
  });

  it('caps the length', () => {
    const pv = parsePv(Array<string>(MAX_PV_LENGTH + 5).fill('g1f3').join(' '), 'g1f3');
    expect(pv).toHaveLength(MAX_PV_LENGTH);
  });

  it.each([
    ['', 'empty'],
    ['   ', 'blank'],
    ['d2d4 d7d5', 'not starting with the best move'],
    ['e2e4 junk', 'containing a malformed move'],
  ])('falls back to the best move when the PV is %j (%s)', (text) => {
    expect(parsePv(text, 'e2e4')).toEqual(['e2e4']);
  });
});
