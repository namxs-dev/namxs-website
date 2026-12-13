import { ExplorableDiagram } from './interactive';
import { Caption } from './parts';
import type { Stage, StageArrow } from './stages';

const STAGES: Stage[] = [
  {
    id: 'position', name: 'Position', text: 'position', x: 0, y: 0, w: 74, h: 28,
    detail: 'Bitboards and legal move generation. A Zobrist hash of each position keys the transposition table.',
  },
  {
    id: 'search', name: 'Search', text: 'search', x: 86, y: 0, w: 62, h: 28,
    detail: 'Iterative-deepening alpha-beta with a transposition table, null-move pruning, late-move reductions, killer and history move ordering, bounded quiescence and repetition detection.',
  },
  {
    id: 'eval', name: 'Eval', text: 'eval', x: 160, y: 0, w: 48, h: 28,
    detail: 'In the browser: the classical material and piece-square evaluation. The network below is used by the native engine and is being retrained.',
  },
  {
    id: 'input', name: 'Input layer', text: '768', x: 0, y: 66, w: 46, h: 28,
    detail: 'Input features: 12 piece types × 64 squares, one-hot.',
  },
  {
    id: 'hidden', name: 'Hidden layer', text: '128 ReLU', x: 66, y: 66, w: 76, h: 28,
    detail: 'One hidden layer of 128 ReLU units.',
  },
  {
    id: 'output', name: 'Output', text: '1', x: 162, y: 66, w: 46, h: 28,
    detail: 'A single float score. Weights trained by a NumPy pipeline written from scratch, loaded as raw floats in C++.',
  },
];

const ARROWS: StageArrow[] = [
  { from: [74, 14], to: [86, 14], stages: ['position', 'search'] },
  { from: [148, 14], to: [160, 14], stages: ['search', 'eval'] },
  { from: [46, 80], to: [66, 80], stages: ['input', 'hidden'] },
  { from: [142, 80], to: [162, 80], stages: ['hidden', 'output'] },
];

export default function EngineDiagram() {
  return (
    <ExplorableDiagram
      w={208}
      h={96}
      label="Position, search, evaluator; the evaluator is a 768, 128, 1 network."
      stages={STAGES}
      arrows={ARROWS}
      initial="search"
    >
      <Caption x={0} y={54}>evaluator network</Caption>
    </ExplorableDiagram>
  );
}
