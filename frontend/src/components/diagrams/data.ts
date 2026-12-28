import type { DiagramData, Stage, StageArrow } from './stages';

/** Stage copy uses only facts from content/projects.ts for that project. */

export const ENGINE: DiagramData = {
  initial: 'search',
  stages: [
    {
      id: 'position', name: 'Position', text: 'position', x: 0, y: 0, w: 74, h: 28,
      detail: 'Bitboards and legal move generation. A Zobrist hash of each position keys the transposition table.',
    },
    {
      id: 'search', name: 'Search', text: 'search', x: 86, y: 0, w: 62, h: 28,
      detail: 'Iterative-deepening alpha-beta with a transposition table, null-move pruning, late-move reductions, killer and history move ordering, bounded quiescence and repetition detection.',
    },
    {
      id: 'eval', name: 'Eval', text: 'eval', x: 160, y: 0, w: 48, h: 28,
      detail: 'In the browser: the classical material and piece-square evaluation. The network below is used by the native engine and is being retrained.',
    },
    {
      id: 'input', name: 'Input layer', text: '768', x: 0, y: 66, w: 46, h: 28,
      detail: 'Input features: 12 piece types × 64 squares, one-hot.',
    },
    {
      id: 'hidden', name: 'Hidden layer', text: '128 ReLU', x: 66, y: 66, w: 76, h: 28,
      detail: 'One hidden layer of 128 ReLU units.',
    },
    {
      id: 'output', name: 'Output', text: '1', x: 162, y: 66, w: 46, h: 28,
      detail: 'A single float score. Weights trained by a NumPy pipeline written from scratch, loaded as raw floats in C++.',
    },
  ],
  arrows: [
    { from: [74, 14], to: [86, 14], stages: ['position', 'search'] },
    { from: [148, 14], to: [160, 14], stages: ['search', 'eval'] },
    { from: [46, 80], to: [66, 80], stages: ['input', 'hidden'] },
    { from: [142, 80], to: [162, 80], stages: ['hidden', 'output'] },
  ],
};

export const KV: DiagramData = {
  initial: 'leader',
  stages: [
    {
      id: 'client', name: 'Client', text: 'client', x: 72, y: 0, w: 64, h: 28,
      detail: 'Sends GET, SET and DELETE over TCP to the leader. Any other node answers with the leader it knows.',
    },
    {
      id: 'leader', name: 'Leader', text: 'leader', x: 72, y: 54, w: 64, h: 28,
      detail: 'Syncs each command to its log on disk, sends it to the followers, and commits it once a majority has it. Requests that wait at the same time share one disk sync.',
    },
    {
      id: 'follower-1', name: 'Follower 1', text: 'follower', x: 0, y: 112, w: 92, h: 28,
      detail: 'Syncs entries to its own log before acknowledging them, then applies committed ones to its sharded map.',
    },
    {
      id: 'follower-2', name: 'Follower 2', text: 'follower', x: 116, y: 112, w: 92, h: 28,
      detail: 'If heartbeats stop, a follower stands for election after a randomised timeout. Three nodes keep working with one down.',
    },
  ],
  arrows: [
    { from: [104, 28], to: [104, 54], stages: ['client', 'leader'] },
    { from: [92, 82], to: [56, 112], stages: ['leader', 'follower-1'] },
    { from: [116, 82], to: [152, 112], stages: ['leader', 'follower-2'] },
  ],
};

const db = (id: string, name: string, text: string, detail: string, i: number): Stage =>
  ({ id, name, text, x: 34, y: i * 40, w: 140, h: 28, detail });

const DB_STAGES: Stage[] = [
  db('sql', 'Parser', 'SQL', 'The SQL parser reads the query.', 0),
  db('executor', 'Executor', 'executor', 'Runs the query with a sequential scan or an index scan.', 1),
  db('btree', 'Index', 'B+ tree', 'A B+ tree index. A lookup descends from the root to a leaf.', 2),
  db('buffer', 'Buffer pool', 'buffer pool', 'Holds pages in memory, with LRU eviction.', 3),
  db('disk', 'Storage', 'pages on disk', 'Page-based persistent storage.', 4),
];

export const DB: DiagramData = {
  initial: 'btree',
  stages: DB_STAGES,
  arrows: DB_STAGES.slice(1).map((s, i): StageArrow => ({
    from: [104, 28 + i * 40],
    to: [104, 40 + i * 40],
    stages: [DB_STAGES[i].id, s.id],
  })),
};

const WEB: Pick<Stage, 'id' | 'name' | 'text' | 'detail' | 'dashed'>[] = [
  { id: 'photos', name: 'Photos', text: 'photos', detail: 'Immich, with its own Postgres database.' },
  { id: 'media', name: 'Media', text: 'media', detail: 'Jellyfin.' },
  { id: 'monitoring', name: 'Monitoring', text: 'monitoring', detail: 'Beszel.' },
  { id: 'chess', name: 'Chess', text: 'chess', detail: 'Planned. A C++ chess inference endpoint.', dashed: true },
];

/** Solid = running. Dashed = planned. */
export const HOMELAB: DiagramData = {
  initial: 'proxy',
  stages: [
    {
      id: 'host', name: 'One host', text: 'one host', x: 1, y: 1, w: 206, h: 160, frame: true,
      detail: 'Dell OptiPlex 3080 Micro, i5-10500T (6 cores, 12 threads), 32 GB DDR4, running Ubuntu Server and Docker. Reachable only over a private VPN.',
    },
    {
      id: 'proxy', name: 'Reverse proxy', text: ['reverse', 'proxy'], x: 10, y: 59, w: 72, h: 60,
      detail: 'Nginx, in front of every web service.',
    },
    ...WEB.map((s, i): Stage => ({ ...s, x: 110, y: 32 + i * 30, w: 88, h: 24 })),
  ],
  arrows: WEB.map((s, i): StageArrow => ({ from: [82, 71 + i * 12], to: [110, 44 + i * 30], stages: ['proxy', s.id], dashed: s.dashed })),
};
