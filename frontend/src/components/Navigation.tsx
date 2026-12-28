import { Home, FolderGit2, User, Mail, ChessPawn, Brain } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { TAB_IDS, TAB_LABELS, tabHash, type TabId } from '../tabs';

const ICONS: Record<TabId, LucideIcon> = {
  home: Home,
  projects: FolderGit2,
  chess: ChessPawn,
  skills: Brain,
  about: User,
  contact: Mail,
};
const tabs = TAB_IDS.map(id => ({ id, label: TAB_LABELS[id], icon: ICONS[id] }));

interface NavigationProps {
  activeTab: TabId;
}

export default function Navigation({ activeTab }: NavigationProps) {
  // Phones always show every label, under its icon. From sm the label sits beside the icon and
  // expands for the open tab, on mouse hover and on keyboard focus; Home shows all of them from md
  const [hoverTab, setHoverTab] = useState<TabId | null>(null);
  const [focusTab, setFocusTab] = useState<TabId | null>(null);

  return (
    <nav
      aria-label="Primary"
      className="flex items-center sm:gap-2 p-1.5 sm:p-2 max-w-[calc(100vw-1rem)] bg-[#f9f4e8] rounded-full shadow-[0_4px_14px_rgba(31,60,92,0.08)] border border-[#1f3c5c]/20 pointer-events-auto shrink-0"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const isExpanded = isActive || hoverTab === tab.id || focusTab === tab.id;

        return (
          <a
            key={tab.id}
            href={tabHash(tab.id)}
            aria-label={tab.label}
            aria-current={isActive ? 'page' : undefined}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHoverTab(tab.id)}
            onPointerLeave={() => setHoverTab(null)}
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && setFocusTab(tab.id)}
            onBlur={() => setFocusTab(null)}
            className={`relative flex items-center justify-center rounded-2xl sm:rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c] ${isActive
              ? 'bg-[#1f3c5c] text-[#f9f4e8]'
              : 'bg-transparent text-[#1f3c5c] hover:bg-black/5'
              }`}
          >
            <div className="flex min-w-11 flex-col items-center px-1 min-[375px]:px-2 pt-2 pb-1.5 sm:min-w-0 sm:flex-row sm:px-4 sm:py-3">
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
              {/* The column grows from 0fr to 1fr, which animates to the label's own width */}
              <span
                aria-hidden="true"
                className={`mt-1 grid whitespace-nowrap text-[10px] leading-none tracking-normal sm:mt-0 sm:text-sm sm:tracking-wide sm:transition-[grid-template-columns,margin,opacity] sm:duration-200 sm:ease-out motion-reduce:transition-none ${isExpanded ? 'sm:grid-cols-[1fr] sm:ml-3' : 'sm:grid-cols-[0fr] sm:opacity-0'} ${activeTab === 'home' ? 'md:grid-cols-[1fr] md:ml-3 md:opacity-100' : ''}`}
              >
                <span className="min-w-0 overflow-hidden">{tab.label}</span>
              </span>
            </div>
          </a>
        );
      })}
    </nav>
  );
}
