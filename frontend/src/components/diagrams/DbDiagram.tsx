import { Arrow, Box, Diagram } from './parts';

const STAGES = ['SQL', 'executor', 'B+ tree', 'buffer pool', 'pages on disk'];

export default function DbDiagram() {
  return (
    <Diagram w={208} h={190} label="Query path from SQL down to pages on disk.">
      {STAGES.map((t, i) => (
        <g key={t}>
          <Box x={34} y={i * 40} w={140} h={28} text={t} />
          {i < STAGES.length - 1 && <Arrow from={[104, 28 + i * 40]} to={[104, 40 + i * 40]} />}
        </g>
      ))}
    </Diagram>
  );
}
