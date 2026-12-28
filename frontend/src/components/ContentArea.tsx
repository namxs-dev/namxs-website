import type { ReactNode } from 'react';
import BentoGrid from './bento/BentoGrid';
import ChessTab from './ChessTab';
import ProjectCard from './projects/ProjectCard';
import SkillsPage from './pages/SkillsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import { PROJECTS } from '../content/projects';
import { TAB_LABELS, type TabId } from '../tabs';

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
    // Focusable, so that it scrolls from the keyboard in every browser
    <div role="region" aria-labelledby="tab-heading" tabIndex={0} className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1f3c5c] rounded-lg min-h-0 flex-1 overflow-y-auto sm:[scrollbar-gutter:stable_both-edges] custom-scrollbar my-3 sm:my-5 sm:mx-2 [@media(max-height:499px)]:my-3">
      <div className="px-3 py-3 sm:px-4 md:px-10 md:py-6 lg:px-14 [@media(max-height:499px)]:py-1">
        {/* On short screens the dock already names the tab */}
        <h2 id="tab-heading" className="m-0 mb-5 sm:mb-6 px-1 sm:px-0 [@media(max-height:499px)]:sr-only text-3xl sm:text-4xl font-bold tracking-tight leading-none text-[#1f3c5c]">
          {TAB_LABELS[activeTab]}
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
