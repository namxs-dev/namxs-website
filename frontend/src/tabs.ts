export const TAB_IDS = ['home', 'projects', 'chess', 'skills', 'about', 'contact'] as const;
export type TabId = (typeof TAB_IDS)[number];

/** Opens the Chess tab with its benchmark shown and focused. */
export const BENCH_HASH = '#chess/bench';
