import { ENGINE } from './data';
import { ExplorableDiagram } from './interactive';
import { Caption } from './parts';

export default function EngineDiagram() {
  return (
    <ExplorableDiagram w={208} h={96} label="Position, search, evaluator; the evaluator is a 768, 128, 1 network." {...ENGINE}>
      <Caption x={0} y={54}>evaluator network</Caption>
    </ExplorableDiagram>
  );
}
