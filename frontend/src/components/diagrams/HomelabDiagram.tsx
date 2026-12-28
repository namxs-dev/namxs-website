import { HOMELAB } from './data';
import { ExplorableDiagram } from './interactive';
import { Caption } from './parts';

/** Everything here is planned, so every shape is dashed. Minecraft sits on the host but not behind the proxy. */
export default function HomelabDiagram() {
  return (
    <ExplorableDiagram
      w={208}
      h={222}
      label="Planned: a reverse proxy in front of four web services. A Minecraft server on the same host, not behind the proxy."
      {...HOMELAB}
    >
      <line x1={0} y1={214} x2={24} y2={214} strokeDasharray="3 4" />
      <Caption x={32} y={218}>planned</Caption>
    </ExplorableDiagram>
  );
}
