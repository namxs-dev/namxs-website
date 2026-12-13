import { describe, expect, it } from 'vitest';
import { appendLine, NPS_MIN_SAMPLE_MS, throughput } from './searchLog';

describe('throughput', () => {
  it('hides the rate of a sample shorter than the threshold', () => {
    expect(throughput({ nodes: 5181, elapsedMs: 8 })).toBeNull();
    expect(throughput({ nodes: 1000, elapsedMs: NPS_MIN_SAMPLE_MS - 0.01 })).toBeNull();
    expect(throughput({ nodes: 0, elapsedMs: 0 })).toBeNull();
  });

  it('shows the rate from the threshold on', () => {
    expect(throughput({ nodes: 1000, elapsedMs: NPS_MIN_SAMPLE_MS })).toBe(20_000);
    expect(throughput({ nodes: 1_234_567, elapsedMs: 3000 })).toBe(411_522);
  });

  it('rejects a non-finite time', () => {
    expect(throughput({ nodes: 1000, elapsedMs: Number.NaN })).toBeNull();
  });
});

describe('appendLine', () => {
  const line = (depth: number, tag = '') => ({ depth, tag });

  it('appends a new depth', () => {
    expect(appendLine([line(1), line(2)], line(3))).toEqual([line(1), line(2), line(3)]);
  });

  it('replaces a line of the same depth in place', () => {
    expect(appendLine([line(1), line(2, 'old'), line(3)], line(2, 'new'))).toEqual([line(1), line(2, 'new'), line(3)]);
  });

  it('keeps depth order and does not mutate the log', () => {
    const lines = [line(2), line(4)];
    expect(appendLine(lines, line(3))).toEqual([line(2), line(3), line(4)]);
    expect(lines).toEqual([line(2), line(4)]);
  });

  it('starts a log from empty', () => {
    expect(appendLine([], line(1))).toEqual([line(1)]);
  });
});
