import { Arrow, Box, Diagram, Label } from './parts';

export default function EngineDiagram() {
  return (
    <Diagram
      w={208}
      h={96}
      label="Position, search, evaluator; the evaluator is a 768, 128, 1 network."
    >
      <Box x={0} y={0} w={74} h={28} text="position" />
      <Arrow from={[74, 14]} to={[86, 14]} />
      <Box x={86} y={0} w={62} h={28} text="search" />
      <Arrow from={[148, 14]} to={[160, 14]} />
      <Box x={160} y={0} w={48} h={28} text="eval" />
      <Label x={0} y={54} anchor="start">evaluator network</Label>
      <Box x={0} y={66} w={46} h={28} text="768" />
      <Arrow from={[46, 80]} to={[66, 80]} />
      <Box x={66} y={66} w={76} h={28} text="128 ReLU" />
      <Arrow from={[142, 80]} to={[162, 80]} />
      <Box x={162} y={66} w={46} h={28} text="1" />
    </Diagram>
  );
}
