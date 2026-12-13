import { motion, useReducedMotion } from 'framer-motion';
import SnoutMark from './SnoutMark';
import { TAGLINE, TAGLINE_CLASS } from './BrandHero';

interface LoadingScreenProps {
  heroY?: number;
}

export const LOAD_MS = 330;
const EXIT_S = 0.25;

const LoadingScreen = ({ heroY = 0 }: LoadingScreenProps) => {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center bg-[#f9f4e8]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0 : EXIT_S, ease: 'easeOut' } }}
      aria-hidden="true"
    >
      {/* Mirrors BrandHero geometry so the handoff does not shift */}
      <div
        className="fixed top-0 left-0 right-0 flex justify-center pointer-events-none"
        style={{ transform: `translateY(${heroY}px)` }}
      >
        <div className="flex flex-col items-center justify-center pt-8 pb-10 px-4 sm:px-16">
          <div className="p-1 -mb-8 relative z-10">
            <SnoutMark
              strokeWidth={0.47}
              draw={!reduced}
              drawDuration={(LOAD_MS - 110) / 1000}
              className="w-32 h-32 text-[#1f3c5c]"
            />
          </div>
          <div className="px-6 pb-2 pt-1">
            <div className="wordmark select-none">
              namxs
            </div>
          </div>
          <p className={TAGLINE_CLASS}>{TAGLINE}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;
