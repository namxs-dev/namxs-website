import { Arrow, Box, Diagram, Label } from './parts';

const WEB = ['namxs.com', 'chess', 'media', 'photos'];

/** Everything here is planned, so every shape is dashed. Minecraft sits on the host but not behind the proxy. */
export default function HomelabDiagram() {
  return (
    <Diagram
      w={208}
      h={222}
      label="Planned: a reverse proxy in front of four web services. A Minecraft server on the same host, not behind the proxy."
    >
      <rect x={1} y={1} width={206} height={196} rx={10} strokeDasharray="3 4" />
      <Label x={12} y={20} anchor="start">one host</Label>
      <Box x={10} y={56} w={72} h={60} text={['reverse', 'proxy']} dashed />
      {WEB.map((t, i) => (
        <g key={t}>
          <Box x={110} y={32 + i * 30} w={88} h={24} text={t} dashed />
          <Arrow from={[82, 64 + i * 12]} to={[110, 44 + i * 30]} dashed />
        </g>
      ))}
      <Box x={110} y={164} w={88} h={24} text="minecraft" dashed />
      <line x1={0} y1={214} x2={24} y2={214} strokeDasharray="3 4" />
      <Label x={32} y={218} anchor="start">planned</Label>
    </Diagram>
  );
}
