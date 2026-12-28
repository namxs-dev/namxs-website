import { KV } from './data';
import { ExplorableDiagram } from './interactive';

export default function KvDiagram() {
  return <ExplorableDiagram w={208} h={140} label="A client talks to the leader, which replicates to two followers." {...KV} />;
}
