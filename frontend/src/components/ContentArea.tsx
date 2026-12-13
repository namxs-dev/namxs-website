import type { ReactNode } from 'react';
import BentoGrid from './bento/BentoGrid';
import BentoCard from './bento/BentoCard';
import ChessTab from './ChessTab';
import type { TabId } from '../tabs';

const NOTE = 'Write-up in progress.';
const SOON = <BentoCard title="Coming soon" span="full">{NOTE}</BentoCard>;

const PROJECTS = [
  { title: 'chess-nn-eval', span: 'wide' },
  { title: 'distributed-kv-store', span: 'narrow' },
  { title: 'Relational DB engine', span: 'narrow' },
  { title: 'Homelab', span: 'wide' },
] as const;

// Record over every non-home tab: adding a TabId without content fails to compile.
const CONTENT: Record<Exclude<TabId, 'home'>, ReactNode> = {
  projects: PROJECTS.map((p, i) => (
    <BentoCard key={p.title} title={p.title} span={p.span} index={String(i + 1).padStart(2, '0')}>{NOTE}</BentoCard>
  )),
  chess: <ChessTab />, // Its own chunk, with the engine behind it, fetched when the tab opens
  skills: SOON,
  about: SOON,
  contact: SOON,
};

/** Inner content of the tab sheet. Scrolls inside its own box so the scrollbar clears the rounded corners. */
export default function ContentArea({ activeTab }: { activeTab: TabId }) {
  if (activeTab === 'home') return null;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto custom-scrollbar my-5 mr-2 [@media(max-height:499px)]:my-3">
      <div className="px-6 py-4 md:px-12 md:py-8 lg:px-16 lg:py-10 [@media(max-height:499px)]:py-1">
        <h2 className="m-0 mb-6 sm:mb-8 [@media(max-height:499px)]:mb-3 text-3xl sm:text-4xl [@media(max-height:499px)]:text-2xl font-bold capitalize tracking-tight leading-none text-[#1f3c5c]">
          {activeTab}
        </h2>
        <BentoGrid>{CONTENT[activeTab]}</BentoGrid>
      </div>
    </div>
  );
}
