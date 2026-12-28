import type { Metric, Span } from '../components/bento/BentoCard';
import { BENCH_HASH } from '../tabs';

export type DiagramId = 'engine' | 'kv' | 'db' | 'homelab';

export interface Spec {
  label: string;
  /** An array renders as separate short lines. */
  value: string | string[];
}

export interface Project {
  id: string;
  title: string;
  span: Span;
  /** Language or platform, shown top right. */
  tech: string;
  /** E.g. "In progress" or "Running"; omitted when the project is simply described. */
  status?: string;
  purpose: string;
  diagram: DiagramId;
  specs: Spec[];
  /** Unfinished or caveat text, shown set apart from the specs. */
  note?: string;
  metrics: Metric[];
  /** Quiet line at the bottom, e.g. why there is no link. */
  availability?: string;
}

const NB = '\u00a0'; // keeps number-unit pairs on one line

export const PROJECTS: Project[] = [
  {
    id: 'chess-nn-eval',
    title: 'chess-nn-eval',
    span: 'full',
    tech: 'C++20',
    purpose: 'UCI chess engine, written from scratch.',
    diagram: 'engine',
    metrics: [
      {
        label: 'Quiescence search',
        value: `>20M to 5,086${NB}nodes`,
        note: 'Kiwipete, depth 1, classical evaluation. Before: stopped unfinished at 20M. After: ordered captures, depth cap, delta pruning.',
      },
      { label: 'Native tests', value: `71${NB}passing` },
      {
        label: 'In-browser search',
        value: `about 1M${NB}nodes/sec`,
        note: 'WebAssembly, one thread, start position to depth 12, Ryzen 9 8945HS laptop.',
        link: { href: BENCH_HASH, label: 'Run a similar benchmark in your browser' },
      },
    ],
    specs: [
      { label: 'Board', value: 'Bitboards, legal move generation.' },
      {
        label: 'Search',
        value: 'Iterative-deepening alpha-beta, Zobrist transposition table, null-move pruning, late-move reductions.',
      },
      {
        label: 'Evaluator',
        value: `768 → 128 ReLU → 1 float network. NumPy training pipeline written from scratch; raw weights loaded in C++.`,
      },
    ],
    note: 'The browser build uses the classical evaluation while the network is retrained.',
    availability: 'Private repo',
  },
  {
    id: 'distributed-kv-store',
    title: 'distributed-kv-store',
    span: 'full',
    tech: 'C++20',
    status: 'In progress',
    purpose: 'A replicated key-value store, built on Raft.',
    diagram: 'kv',
    metrics: [
      {
        label: 'Throughput',
        value: `20,651${NB}ops/sec`,
        note: `256${NB}clients, 128-byte values, half reads. Three nodes on one laptop (Ryzen 9 8945HS), no real network.`,
      },
      { label: 'Median latency', value: `12.4${NB}ms`, note: `Same run, request to reply. 99th percentile: 17.2${NB}ms.` },
      {
        label: 'Fault simulation',
        value: `200${NB}seeds`,
        note: 'Message loss, delay and reordering, partitions, crashes. Safety checked after every step.',
      },
    ],
    specs: [
      {
        label: 'Consensus',
        value: 'Leader election with randomised timeouts, log replication, quorum commit.',
      },
      {
        label: 'Durability',
        value: 'Term, vote and log are synced to disk before a node acts on them. CRC32-checked log, crash recovery.',
      },
      { label: 'Storage', value: 'Sharded in-memory map, lock striping (std::shared_mutex).' },
      { label: 'In review', value: 'TCP transport, client gateway, benchmark driver, snapshots.' },
    ],
    availability: 'Private repo',
  },
  {
    id: 'relational-db-engine',
    title: 'Relational DB engine',
    span: 'half',
    tech: 'C++',
    purpose: 'An embedded SQL engine.',
    diagram: 'db',
    metrics: [],
    specs: [
      { label: 'Query', value: 'SQL parser and executor. Sequential scan or index scan.' },
      { label: 'Storage', value: 'Page-based persistent storage, buffer pool with LRU eviction.' },
      { label: 'Index', value: 'B+ tree. A lookup descends from the root to a leaf.' },
    ],
    availability: 'Unpublished local project',
  },
  {
    id: 'homelab',
    title: 'Homelab',
    span: 'half',
    tech: 'Linux',
    status: 'Running',
    purpose: 'A single-box home server, reachable only over a private VPN.',
    diagram: 'homelab',
    metrics: [],
    specs: [
      { label: 'Hardware', value: `Dell OptiPlex 3080 Micro, i5-10500T (6${NB}cores, 12${NB}threads), 32${NB}GB DDR4.` },
      { label: 'Setup', value: 'Ubuntu Server, Docker, Nginx reverse proxy, Tailscale. No public ports.' },
      { label: 'Services', value: 'Immich (photos), Jellyfin (media), Beszel (monitoring).' },
      { label: 'Backups', value: 'Mirrored every night to a second disk.' },
      { label: 'Planned', value: 'C++ chess inference endpoint.' },
    ],
  },
];
