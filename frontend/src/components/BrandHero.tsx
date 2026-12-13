import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
// @ts-expect-error - ReactBits components are raw JSX and lack TypeScript definitions
import ClickSpark from './ClickSpark';
import SnoutMark from './SnoutMark';

interface BrandHeroProps {
  isHome?: boolean;
}

export default function BrandHero({ isHome = true }: BrandHeroProps) {
  const reduced = useReducedMotion();
  return (
    <div 
      className="relative pointer-events-none group rounded-[3rem] shrink-0"
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      style={{ WebkitUserDrag: 'none' } as React.CSSProperties}
    >
      <ClickSpark
        sparkColor="#1f3c5c"
        sparkSize={10}
        sparkRadius={60}
        sparkCount={8}
        duration={600}
        easing="ease-out"
      >
        <div className={`flex flex-col items-center justify-center ${
          isHome ? 'pt-8 pb-6 px-4 sm:px-16' : 'pt-1 pb-0 px-8'
        }`}>
          <AnimatePresence mode="popLayout" initial={false}>
            {isHome && (
              <motion.div 
                key="logo"
                initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  transition: { duration: reduced ? 0 : 0.3 }
                }}
                exit={{ 
                  opacity: 0, 
                  transition: { duration: 0 } // Instant vanish
                }}
                className="pointer-events-auto p-1 cursor-pointer active:scale-95 transition-transform duration-300 relative z-10 -mb-8"
              >
                <SnoutMark
                  title="namxs logo"
                  strokeWidth={0.47}
                  className="w-32 h-32 select-none text-[#1f3c5c]"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div 
            className="bg-[#f9f4e8] px-6 py-0 pb-2 pt-1 rounded-[2.5rem] pointer-events-auto cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-300 relative z-0"
            draggable={false}
          >
            <h1 
              className="wordmark select-none pointer-events-none"
              draggable={false}
            >
              namxs
            </h1>
          </div>
        </div>
      </ClickSpark>
    </div>
  );
}
