import { describe, expect, it } from 'vitest';
import { BENCH_HASH, pageTitle, TAB_IDS, tabFromHash, tabHash } from './tabs';

describe('tabFromHash', () => {
  it.each(TAB_IDS)('opens %s from its own link', (id) => {
    expect(tabFromHash(tabHash(id))).toBe(id);
  });

  it('opens Chess from the benchmark link', () => {
    expect(tabFromHash(BENCH_HASH)).toBe('chess');
  });

  it.each(['', '#', '#nope', '#Projects', '#projects/x', '#__proto__'])('falls back to Home for "%s"', (hash) => {
    expect(tabFromHash(hash)).toBe('home');
  });
});

describe('pageTitle', () => {
  it('gives every tab its own title', () => {
    expect(new Set(TAB_IDS.map(pageTitle)).size).toBe(TAB_IDS.length);
  });
});
