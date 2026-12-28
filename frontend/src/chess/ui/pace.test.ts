import { describe, expect, it } from 'vitest';
import { PACE_MAX_MS, PACE_MIN_MS, paceDelay } from './pace';

describe('paceDelay', () => {
  it('waits the full minimum when no time has passed', () => {
    expect(paceDelay(0, () => 0)).toBe(PACE_MIN_MS);
    expect(paceDelay(0, () => 0.5)).toBe((PACE_MIN_MS + PACE_MAX_MS) / 2);
  });

  it('subtracts the time already spent', () => {
    expect(paceDelay(250, () => 0)).toBe(PACE_MIN_MS - 250);
  });

  it('returns 0 once the elapsed time passes the minimum', () => {
    expect(paceDelay(PACE_MIN_MS, () => 0)).toBe(0);
    expect(paceDelay(PACE_MAX_MS, () => 0.999)).toBe(0);
    expect(paceDelay(2000)).toBe(0);
  });

  it('stays within the bounds for any random value', () => {
    for (let i = 0; i < 100; i++) {
      const delay = paceDelay(0);
      expect(delay).toBeGreaterThanOrEqual(PACE_MIN_MS);
      expect(delay).toBeLessThan(PACE_MAX_MS);
    }
  });

  it('is deterministic with an injected random source', () => {
    expect(paceDelay(100, () => 0.25)).toBe(paceDelay(100, () => 0.25));
    expect(paceDelay(100, () => 0.25)).toBe(PACE_MIN_MS + 150 - 100);
  });
});
