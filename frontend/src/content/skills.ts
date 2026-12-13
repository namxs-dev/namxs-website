export interface Skill {
  name: string;
  use: string;
}

export interface SkillGroup {
  group: string;
  /** Items with a known use, one hairline row each. */
  items: Skill[];
  /** Items with no claimed use, shown as one comma line. */
  also?: string[];
}

export const SKILLS: SkillGroup[] = [
  {
    group: 'Systems',
    items: [{ name: 'C++', use: 'chess-nn-eval, distributed-kv-store, the DB engine, embedded internship' }],
    also: ['C'],
  },
  {
    group: 'Languages',
    items: [
      { name: 'Python', use: 'NumPy training pipeline (nn-core-numpy) for chess-nn-eval' },
      { name: 'TypeScript', use: 'this site' },
      { name: 'SQL', use: "the DB engine's query language" },
    ],
    also: ['Java'],
  },
  {
    group: 'Data',
    items: [{ name: 'Storage engine', use: 'page storage, buffer pool, B+ tree indexes in the DB engine' }],
    also: ['PostgreSQL', 'MySQL'],
  },
  {
    group: 'Infrastructure',
    items: [
      { name: 'Linux', use: 'systems support internship' },
      { name: 'Virtualisation', use: 'systems support internship' },
      { name: 'RAID storage', use: 'systems support internship' },
      { name: 'Git', use: "this site's repo" },
      { name: 'GitHub Actions CI', use: "this site's repo" },
    ],
    also: ['Docker', 'TCP/IP'],
  },
  {
    group: 'Tooling',
    items: [],
    also: ['CMake', 'GoogleTest', 'Emscripten / WebAssembly', 'Vite', 'React'],
  },
];
