import { motion } from 'framer-motion';
import { Home, FolderGit2, User, Mail, ChessPawn, Brain } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { TAB_IDS, type TabId } from '../tabs';

const LABELS: Record<TabId, { label: string; icon: LucideIcon }> = {
  home: { label: 'Home', icon: Home },
  projects: { label: 'Projects', icon: FolderGit2 },
  chess: { label: 'Chess', icon: ChessPawn },
  skills: { label: 'Skills', icon: Brain },
  about: { label: 'About', icon: User },
  contact: { label: 'Contact', icon: Mail },
};
const tabs = TAB_IDS.map(id => ({ id, ...LABELS[id] }));

interface NavigationProps {
  activeTab: TabId;
  onTabSelect: (id: TabId) => void;
}

export default function Navigation({ activeTab, onTabSelect }: NavigationProps) {
  // Tab whose label is expanded by mouse hover or keyboard focus (sm and up only)
  const [hoverTab, setHoverTab] = useState<TabId | null>(null);
  const [focusTab, setFocusTab] = useState<TabId | null>(null);

  return (
    <motion.nav
      layout
      aria-label="Primary"
      className="flex items-center gap-1 sm:gap-2 p-1.5 sm:p-2 max-w-[calc(100vw-1rem)] bg-[#f9f4e8]/80 backdrop-blur-xl rounded-full shadow-[0_4px_14px_rgba(31,60,92,0.08)] border border-[#1f3c5c]/20 pointer-events-auto shrink-0"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const isExpanded = isActive || hoverTab === tab.id || focusTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            aria-label={tab.label}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onTabSelect(tab.id)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHoverTab(tab.id)}
            onPointerLeave={() => setHoverTab(null)}
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && setFocusTab(tab.id)}
            onBlur={() => setFocusTab(null)}
            className={`relative flex items-center justify-center rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c] ${isActive
              ? 'bg-[#1f3c5c] text-[#f9f4e8]'
              : 'bg-transparent text-[#1f3c5c] hover:bg-black/5'
              }`}
          >
            <div className="relative z-10 flex items-center px-3.5 py-3 sm:px-4">
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
              <motion.div
                initial={false}
                animate={{
                  width: isExpanded ? 'auto' : 0,
                  opacity: isExpanded ? 1 : 0,
                  marginLeft: isExpanded ? 12 : 0,
                }}
                className="hidden sm:block overflow-hidden whitespace-nowrap text-sm tracking-wide"
                aria-hidden="true"
              >
                {tab.label}
              </motion.div>
            </div>
          </button>
        );
      })}
    </motion.nav>
  );
}
