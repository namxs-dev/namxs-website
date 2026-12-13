import { DB } from './data';
import { ExplorableDiagram } from './interactive';

export default function DbDiagram() {
  return <ExplorableDiagram w={208} h={190} label="Query path from SQL down to pages on disk." {...DB} />;
}
