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

/** Solid = built. Dashed = planned (TCP transport and log replication). */
export const KV: DiagramData = {
  initial: 'leader',
  stages: [
    {
      id: 'client', name: 'Client', text: 'client', x: 72, y: 0, w: 64, h: 28, dashed: true,
      detail: 'Planned. The client connection needs the TCP transport, which is not built yet.',
    },
    {
      id: 'leader', name: 'Leader', text: 'leader', x: 72, y: 54, w: 64, h: 28,
      detail: 'Built: leader election with randomised timeouts, heartbeats and Raft binary RPC framing. On every node, data lives in a sharded map with lock striping (std::shared_mutex), backed by an append-only write-ahead log with CRC32 and crash recovery.',
    },
    {
      id: 'follower-1', name: 'Follower 1', text: 'follower', x: 0, y: 112, w: 92, h: 28,
      detail: 'A replica. Planned: log replication from the leader is not built yet.',
    },
    {
      id: 'follower-2', name: 'Follower 2', text: 'follower', x: 116, y: 112, w: 92, h: 28,
      detail: 'A replica. Planned: log replication from the leader is not built yet.',
    },
  ],
  arrows: [
    { from: [104, 28], to: [104, 54], stages: ['client', 'leader'], dashed: true },
    { from: [92, 82], to: [56, 112], stages: ['leader', 'follower-1'], dashed: true },
    { from: [116, 82], to: [152, 112], stages: ['leader', 'follower-2'], dashed: true },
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

const WEB: [id: string, name: string, text: string, detail: string][] = [
  ['site', 'Website', 'namxs.com', 'Planned. namxs.com, served from this host.'],
  ['chess', 'Chess', 'chess', 'Planned. A C++ chess inference endpoint.'],
  ['media', 'Media', 'media', 'Planned. Jellyfin / Plex.'],
  ['photos', 'Photos', 'photos', 'Planned. Immich.'],
];

/** Everything here is planned, so every shape is dashed. Minecraft sits on the host but not behind the proxy. */
export const HOMELAB: DiagramData = {
  initial: 'proxy',
  stages: [
    {
      id: 'host', name: 'One host', text: 'one host', x: 1, y: 1, w: 206, h: 196, dashed: true, frame: true,
      detail: 'Planned. A Dell OptiPlex 3080 Micro, i5-10500T (6 cores, 12 threads), 32 GB DDR4, running Linux and Docker Compose.',
    },
    {
      id: 'proxy', name: 'Reverse proxy', text: ['reverse', 'proxy'], x: 10, y: 56, w: 72, h: 60, dashed: true,
      detail: 'Planned. A reverse proxy in front of the web services.',
    },
    ...WEB.map(([id, name, text, detail], i): Stage => ({ id, name, text, x: 110, y: 32 + i * 30, w: 88, h: 24, dashed: true, detail })),
    {
      id: 'minecraft', name: 'Minecraft', text: 'minecraft', x: 110, y: 164, w: 88, h: 24, dashed: true,
      detail: 'Planned. A private Minecraft server on the same host, not behind the proxy.',
    },
  ],
  arrows: WEB.map(([id], i): StageArrow => ({ from: [82, 64 + i * 12], to: [110, 44 + i * 30], stages: ['proxy', id], dashed: true })),
};
