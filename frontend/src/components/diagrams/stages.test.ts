import { describe, expect, it } from 'vitest';
import { arrowTouches, keyTarget, stageAccessibleName, stageHeading, stageOrFirst, type Stage, type StageArrow } from './stages';

const stage = (id: string): Stage => ({ id, name: id, text: id, x: 0, y: 0, w: 10, h: 10, detail: `${id} detail` });
const STAGES = [stage('a'), stage('b'), stage('c')];
const AB: StageArrow = { from: [0, 0], to: [1, 0], stages: ['a', 'b'] };

describe('arrowTouches', () => {
  it('is true for either end of the arrow', () => {
    expect(arrowTouches(AB, 'a')).toBe(true);
    expect(arrowTouches(AB, 'b')).toBe(true);
  });

  it('is false for a stage the arrow does not connect', () => {
    expect(arrowTouches(AB, 'c')).toBe(false);
  });
});

describe('stageOrFirst', () => {
  it('finds the stage by id', () => {
    expect(stageOrFirst(STAGES, 'b').id).toBe('b');
  });

  it('falls back to the first stage for an unknown id', () => {
    expect(stageOrFirst(STAGES, 'zzz').id).toBe('a');
  });
});

describe('keyTarget', () => {
  it('moves forward with ArrowRight/ArrowDown and wraps at the end', () => {
    expect(keyTarget('ArrowRight', 0, 3)).toBe(1);
    expect(keyTarget('ArrowDown', 2, 3)).toBe(0);
  });

  it('moves back with ArrowLeft/ArrowUp and wraps at the start', () => {
    expect(keyTarget('ArrowLeft', 2, 3)).toBe(1);
    expect(keyTarget('ArrowUp', 0, 3)).toBe(2);
  });

  it('jumps to the ends with Home and End', () => {
    expect(keyTarget('Home', 2, 3)).toBe(0);
    expect(keyTarget('End', 0, 3)).toBe(2);
  });

  it('ignores other keys', () => {
    expect(keyTarget('Tab', 1, 3)).toBeNull();
    expect(keyTarget(' ', 1, 3)).toBeNull();
  });
});

describe('stage naming', () => {
  const hidden: Stage = { ...stage('hidden'), name: 'Hidden layer', text: '128 ReLU' };
  const search: Stage = { ...stage('search'), name: 'Search', text: 'search' };
  const proxy: Stage = { ...stage('proxy'), name: 'Proxy', text: ['reverse', 'proxy'] };

  it('joins name and box text when they differ', () => {
    expect(stageHeading(hidden)).toBe('Hidden layer · 128 ReLU');
    expect(stageAccessibleName(hidden)).toBe('Hidden layer, 128 ReLU');
  });

  it('uses the name alone when it matches the box text, ignoring case', () => {
    expect(stageHeading(search)).toBe('Search');
    expect(stageAccessibleName(search)).toBe('Search');
  });

  it('joins two-line box text with a space', () => {
    expect(stageHeading(proxy)).toBe('Proxy · reverse proxy');
  });
});
