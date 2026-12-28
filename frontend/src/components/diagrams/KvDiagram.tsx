import { KV } from './data';
import { ExplorableDiagram } from './interactive';
import { Caption } from './parts';

/** Solid = built. Dashed = planned (TCP transport and log replication). */
export default function KvDiagram() {
  return (
    <ExplorableDiagram
      w={208}
      h={184}
      label="Client, leader and two followers. Replication and the client connection are planned."
      {...KV}
    >
      <line x1={0} y1={160} x2={24} y2={160} />
      <Caption x={32} y={164}>built</Caption>
      <line x1={0} y1={176} x2={24} y2={176} strokeDasharray="3 4" />
      <Caption x={32} y={180}>planned</Caption>
    </ExplorableDiagram>
  );
}
