import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import SnoutMark from './SnoutMark';

export const TAGLINE = 'Systems software engineer: C++, distributed systems, self-hosted infrastructure';

/** Shared by the hero and the loader so the handoff does not shift. */
export const TAGLINE_CLASS =
  'mx-auto -mt-4 max-w-[36ch] sm:max-w-[48ch] text-center text-balance text-sm leading-snug text-[#4b5563]';

interface BrandHeroProps {
  isHome?: boolean;
  onHome?: () => void;
}

export default function BrandHero({ isHome = true, onHome }: BrandHeroProps) {
  const reduced = useReducedMotion();
  return (
    <div className="relative pointer-events-none rounded-[3rem] shrink-0">
      <div className={`flex flex-col items-center justify-center ${
        isHome ? 'pt-8 pb-10 px-4 sm:px-16' : 'pt-1 pb-0 px-8'
      }`}>
        <AnimatePresence mode="popLayout" initial={false}>
          {isHome && (
            <motion.div
              key="logo"
              initial={reduced ? false : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: reduced ? 0 : 0.3 } }}
              exit={{ opacity: 0, transition: { duration: 0 } }}
              className="p-1 relative z-10 -mb-8"
            >
              <SnoutMark
                title="namxs logo"
                strokeWidth={0.47}
                className="w-32 h-32 select-none text-[#1f3c5c]"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="px-6 pb-2 pt-1 relative z-0">
          <h1 className={`wordmark select-none ${isHome ? '' : '[@media(max-height:499px)]:my-1.5 [@media(max-height:499px)]:text-[28px]'}`}>
            <button
              type="button"
              aria-label={isHome ? 'namxs' : 'namxs, go to Home'}
              aria-current={isHome ? 'page' : undefined}
              onClick={isHome ? undefined : onHome}
              className={`pointer-events-auto relative block rounded-lg after:absolute after:-inset-x-2 after:-inset-y-1 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f3c5c] ${
                isHome
                  ? 'cursor-default'
                  : 'cursor-pointer transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100'
              }`}
            >
              namxs
            </button>
          </h1>
        </div>

        {isHome && <p className={TAGLINE_CLASS}>{TAGLINE}</p>}
      </div>
    </div>
  );
}
