export const TAB_IDS = ['home', 'projects', 'chess', 'skills', 'about', 'contact'] as const;
export type TabId = (typeof TAB_IDS)[number];
