import type { ReactNode } from 'react';
import BentoGrid from './bento/BentoGrid';
import ChessTab from './ChessTab';
import ProjectCard from './projects/ProjectCard';
import SkillsPage from './pages/SkillsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import { PROJECTS } from '../content/projects';
import type { TabId } from '../tabs';

// Record over every non-home tab but Chess (rendered below with its props): adding a TabId
// without content fails to compile.
const CONTENT: Record<Exclude<TabId, 'home' | 'chess'>, ReactNode> = {
  projects: PROJECTS.map((p, i) => <ProjectCard key={p.id} project={p} index={String(i + 1).padStart(2, '0')} />),
  skills: <SkillsPage />,
  about: <AboutPage />,
  contact: <ContactPage />,
};

/** Inner content of the tab sheet. Scrolls inside its own box so the scrollbar clears the rounded corners. */
interface ContentAreaProps {
  activeTab: TabId;
  benchRequested: boolean; // Passed to the Chess tab
  onBenchShown: () => void;
}

export default function ContentArea({ activeTab, benchRequested, onBenchShown }: ContentAreaProps) {
  if (activeTab === 'home') return null;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable] custom-scrollbar my-5 mr-2 [@media(max-height:499px)]:my-3">
      <div className="px-6 py-4 md:px-12 md:py-8 lg:px-16 lg:py-10 [@media(max-height:499px)]:py-1">
        <h2 className="m-0 mb-6 sm:mb-8 [@media(max-height:499px)]:mb-3 text-3xl sm:text-4xl [@media(max-height:499px)]:text-2xl font-bold capitalize tracking-tight leading-none text-[#1f3c5c]">
          {activeTab}
        </h2>
        <BentoGrid>
          {activeTab === 'chess'
            // Its own chunk, with the engine behind it, fetched when the tab opens
            ? <ChessTab benchRequested={benchRequested} onBenchShown={onBenchShown} />
            : CONTENT[activeTab]}
        </BentoGrid>
      </div>
    </div>
  );
}
