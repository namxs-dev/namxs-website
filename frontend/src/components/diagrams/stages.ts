export type Pt = readonly [number, number];

/** One selectable box in an explorable diagram. */
export interface Stage {
  id: string;
  /** Name shown in the detail panel and used as the control's accessible name. */
  name: string;
  /** Text drawn inside the box; two strings render as two lines. */
  text: string | [string, string];
  x: number;
  y: number;
  w: number;
  h: number;
  /** One or two short factual sentences. */
  detail: string;
  dashed?: boolean;
  /** Draw as an enclosing frame: larger corner radius, text as a top-left caption. */
  frame?: boolean;
}

/** An arrow drawn between two points, tied to the stages it connects. */
export interface StageArrow {
  from: Pt;
  to: Pt;
  stages: readonly string[];
  dashed?: boolean;
}

/** Everything an explorable diagram needs besides its size and label. */
export interface DiagramData {
  stages: readonly Stage[];
  arrows: readonly StageArrow[];
  /** Id of the stage selected before any interaction. */
  initial: string;
}

export function arrowTouches(arrow: StageArrow, stageId: string): boolean {
  return arrow.stages.includes(stageId);
}

/** The stage with `id`, falling back to the first stage so the detail is never empty. */
export function stageOrFirst(stages: readonly Stage[], id: string): Stage {
  return stages.find(s => s.id === id) ?? stages[0];
}

function boxText(stage: Stage): string {
  return typeof stage.text === 'string' ? stage.text : stage.text.join(' ');
}

/** Panel heading: "Hidden layer · 128 ReLU", or just the name when it matches the box text. */
export function stageHeading(stage: Stage): string {
  const text = boxText(stage);
  return text.toLowerCase() === stage.name.toLowerCase() ? stage.name : `${stage.name} · ${text}`;
}

/** Accessible name; always contains the visible box text. */
export function stageAccessibleName(stage: Stage): string {
  const text = boxText(stage);
  return text.toLowerCase() === stage.name.toLowerCase() ? stage.name : `${stage.name}, ${text}`;
}

/** Radio-group keyboard model: the index a key moves to (wrapping), or null if the key is not handled. */
export function keyTarget(key: string, index: number, count: number): number | null {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (index + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (index - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
