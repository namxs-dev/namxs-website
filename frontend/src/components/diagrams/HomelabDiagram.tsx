import { HOMELAB } from './data';
import { ExplorableDiagram } from './interactive';
import { Caption } from './parts';

/** Solid = running. Dashed = planned. */
export default function HomelabDiagram() {
  return (
    <ExplorableDiagram
      w={208}
      h={204}
      label="One host with a reverse proxy in front of photos, media and monitoring. A chess service is planned."
      {...HOMELAB}
    >
      <line x1={0} y1={180} x2={24} y2={180} />
      <Caption x={32} y={184}>running</Caption>
      <line x1={0} y1={196} x2={24} y2={196} strokeDasharray="3 4" />
      <Caption x={32} y={200}>planned</Caption>
    </ExplorableDiagram>
  );
}
