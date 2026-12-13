import { Arrow, Box, Diagram, Label } from './parts';

/** Solid = built. Dashed = planned (TCP transport and log replication). */
export default function KvDiagram() {
  return (
    <Diagram
      w={208}
      h={184}
      label="Client, leader and two followers. Replication and the client connection are planned."
    >
      <Box x={72} y={0} w={64} h={28} text="client" />
      <Arrow from={[104, 28]} to={[104, 54]} dashed />
      <Box x={72} y={54} w={64} h={28} text="leader" />
      <Box x={0} y={112} w={92} h={28} text="follower" />
      <Box x={116} y={112} w={92} h={28} text="follower" />
      <Arrow from={[92, 82]} to={[56, 112]} dashed />
      <Arrow from={[116, 82]} to={[152, 112]} dashed />
      <Label x={0} y={164} anchor="start">solid = built</Label>
      <Label x={0} y={180} anchor="start">dashed = planned</Label>
    </Diagram>
  );
}
