export const TAB_IDS = ['home', 'projects', 'chess', 'skills', 'about', 'contact'] as const;
export type TabId = (typeof TAB_IDS)[number];

export const TAB_LABELS: Record<TabId, string> = {
  home: 'Home',
  projects: 'Projects',
  chess: 'Chess',
  skills: 'Skills',
  about: 'About',
  contact: 'Contact',
};

/** Opens the Chess tab with its benchmark shown and focused. */
export const BENCH_HASH = '#chess/bench';

/** The link to a tab. The open tab lives in the URL, so refresh, back and forward work. */
export const tabHash = (id: TabId) => `#${id}`;

/** The tab a URL hash opens; Home for an empty or unknown one. */
export function tabFromHash(hash: string): TabId {
  if (hash === BENCH_HASH) return 'chess';
  return TAB_IDS.find((id) => tabHash(id) === hash) ?? 'home';
}

export const pageTitle = (id: TabId) =>
  id === 'home' ? 'namxs · Systems software engineer' : `${TAB_LABELS[id]} · namxs`;
