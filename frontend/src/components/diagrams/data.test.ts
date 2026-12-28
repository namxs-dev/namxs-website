import { describe, expect, it } from 'vitest';
import { DB, ENGINE, HOMELAB, KV } from './data';

describe.each(Object.entries({ ENGINE, KV, DB, HOMELAB }))('%s diagram data', (_, data) => {
  const ids = data.stages.map(s => s.id);

  it('has unique stage ids', () => {
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('starts on a stage that exists', () => {
    expect(ids).toContain(data.initial);
  });

  it('ties every arrow to stages that exist', () => {
    for (const a of data.arrows) for (const id of a.stages) expect(ids).toContain(id);
  });

  it('gives every stage a detail', () => {
    for (const s of data.stages) expect(s.detail.length).toBeGreaterThan(0);
  });
});
