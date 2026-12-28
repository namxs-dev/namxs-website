import { describe, expect, it } from 'vitest';
import { ChessError } from '../backend';
import type { ChessErrorCode } from '../protocol';
import { engineProblem, resultText } from './useChessGame';

const down = (status: 'unavailable' | 'failed', code: ChessErrorCode) =>
  engineProblem({ status, error: new ChessError(code, 'detail') });

describe('engineProblem', () => {
  it('blames the browser only when it lacks what the engine needs', () => {
    expect(down('unavailable', 'unsupported')?.headline).toBe('The engine cannot run in this browser.');
  });

  it.each(['load-failed', 'api-version', 'engine-fault'] as const)('calls %s a failed load', (code) => {
    expect(down('unavailable', code)).toEqual({ headline: 'The engine could not be loaded.', detail: 'detail' });
  });

  it('says a working engine stopped', () => {
    expect(down('failed', 'timeout')).toEqual({ headline: 'The engine stopped.', detail: 'detail' });
  });

  it.each(['idle', 'loading', 'ready', 'thinking'] as const)('reports nothing while %s', (status) => {
    expect(engineProblem({ status })).toBeNull();
  });
});

describe('resultText', () => {
  it('names a draw by insufficient material', () => {
    const position = { fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1', legalMoves: [], inCheck: false };
    expect(resultText({ ...position, status: 'draw-insufficient-material' })).toBe('Draw by insufficient material.');
  });
});
