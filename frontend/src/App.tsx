import BrandHero from './components/BrandHero'
import Navigation from './components/Navigation'
import { BENCH_HASH, type TabId } from './tabs'
import ContentArea from './components/ContentArea'
import LoadingScreen, { LOAD_MS } from './components/LoadingScreen'

import { useState, useLayoutEffect, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

function App() {
  // The one deep link, BENCH_HASH (the Projects tab's benchmark link, or a page loaded with it):
  // it opens the Chess tab and asks it to show its benchmark until it has
  const linkedToBench = () => location.hash === BENCH_HASH;
  const [activeTab, setActiveTab] = useState<TabId>(() => (linkedToBench() ? 'chess' : 'home'));
  const [benchRequested, setBenchRequested] = useState(linkedToBench);
  const [isLoading, setIsLoading] = useState(true);
  const [springing, setSpringing] = useState(false);
  const reducedMotion = useReducedMotion();
  const springTimer = useRef<number>(0);
  // Only tab changes spring; resize and font re-measures snap.
  const selectTab = (id: TabId) => {
    setSpringing(true);
    setActiveTab(id);
    if (id !== 'chess') setBenchRequested(false);
    window.clearTimeout(springTimer.current);
    springTimer.current = window.setTimeout(() => setSpringing(false), 700);
  };
  useEffect(() => () => window.clearTimeout(springTimer.current), []);

  useEffect(() => {
    // Cleared at once, so following the link again is a new hash change
    const clearHash = () => history.replaceState(history.state, '', location.pathname + location.search);
    if (linkedToBench()) clearHash(); // Page load: the state above already holds it
    const follow = () => {
      if (!linkedToBench()) return;
      clearHash();
      setActiveTab('chess');
      setBenchRequested(true);
    };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  // Refs to measure real rendered heights before the first paint
  const brandHeroRef = useRef<HTMLDivElement>(null);
  const navRef       = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ vw: 1280, vh: 800, heroH: 180, navH: 60 });

  useEffect(() => {
    // Short intro: mark draws on (~300 ms), then a ~250 ms fade-out exit
    document.body.classList.add('loading');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => {
      setIsLoading(false);
      document.body.classList.remove('loading');
    }, reduced ? 0 : LOAD_MS);
    return () => {
      clearTimeout(timer);
      document.body.classList.remove('loading');
    };
  }, []);

  useLayoutEffect(() => {
    const measure = () => setDims(prev => {
      const next = {
        vw:    window.innerWidth,
        vh:    window.innerHeight,
        heroH: brandHeroRef.current?.offsetHeight ?? 180,
        navH:  navRef.current?.offsetHeight       ?? 60,
      };
      return prev.vw === next.vw && prev.vh === next.vh && prev.heroH === next.heroH && prev.navH === next.navH ? prev : next;
    });
    measure();
    const ro = new ResizeObserver(measure);
    if (brandHeroRef.current) ro.observe(brandHeroRef.current);
    if (navRef.current) ro.observe(navRef.current);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const isHome = activeTab === 'home';
  const spring = springing && !reducedMotion ? { type: 'spring' as const, bounce: 0, duration: 0.6 } : { duration: 0 };
  const fade = { duration: reducedMotion ? 0 : 0.15, ease: 'easeOut' as const };
  const { vw, vh, heroH, navH } = dims;
  const short = vh < 500;

  // ── Home state ──────────────────────────────────────────────
  // Slightly above vertical centre (~44% of vh) — proportional on all screens
  const heroHomeY = (vh - heroH) / 2 - vh * 0.06;
  const navHomeY  = heroHomeY + heroH - 16; // pulled up to overlap padding

  // ── Tab state ───────────────────────────────────────────────
  const heroTabY = 4;                   // hero tucked closer to top
  const navTabY  = vh - navH - (short ? 8 : 16);      // nav 16 px from bottom

  // Content area sits between the two fixed elements in tab state
  const contentTop    = heroTabY + heroH + 4;   // 4 px below hero bottom
  const contentBottom = navH + (short ? 16 : 24) + (vw < 640 ? 8 : 0);              // 8 px above nav top

  const sheetMaxH = Math.max(0, vh - contentTop - contentBottom);

  return (
    <div className="relative w-full h-[100dvh] bg-[#f9f4e8] overflow-hidden text-[#1f3c5c] font-sans">
      <AnimatePresence>
        {isLoading && <LoadingScreen key="loader" heroY={heroHomeY} />}
      </AnimatePresence>

      {/* ── Brand Hero ───────────────────────────────────────── */}
      {/* Fixed + y-transform: springs between centred (home) and near-top (tab).
          Never participates in flex flow, so nothing can displace it. */}
      <motion.div
        ref={brandHeroRef}
        className="fixed top-0 left-0 right-0 z-10 flex justify-center pointer-events-none"
        initial={false}
        animate={{ 
          y: isHome ? heroHomeY : heroTabY,
          opacity: 1 
        }}
        transition={spring}
      >
        <BrandHero isHome={isHome} onHome={() => selectTab('home')} />
      </motion.div>

      {/* ── Content Area ─────────────────────────────────────── */}
      {/* One sheet, always the full available height. It fades only when entering or
          leaving Home; between tabs only its inner content fades (opacity, 150 ms). */}
      <AnimatePresence>
        {!isHome && !isLoading && (
          <motion.div
            key="sheet"
            className={`fixed z-10 w-[calc(100vw-2rem)] max-w-5xl flex flex-col overflow-hidden pointer-events-auto bg-[#f9f4e8] border border-[#1f3c5c]/20 shadow-[0_8px_28px_rgba(31,60,92,0.10)] ${short ? 'rounded-[1.75rem]' : 'rounded-[3rem]'}`}
            style={{ top: contentTop, height: sheetMaxH, left: '50%', x: '-50%' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                className="flex min-h-0 flex-1 flex-col"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
              >
                <ContentArea activeTab={activeTab} benchRequested={benchRequested} onBenchShown={() => setBenchRequested(false)} />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Navigation ───────────────────────────────────────── */}
      {/* Fixed + y-transform: springs between just-below-hero (home) and near-bottom (tab).
          Because it's fixed, content area mounting/unmounting cannot affect its position. */}
      <motion.div
        ref={navRef}
        className="fixed top-0 left-0 right-0 z-20 flex justify-center pointer-events-none"
        initial={false}
        animate={{ 
          y: isHome ? navHomeY : navTabY,
          opacity: isLoading ? 0 : 1 
        }}
        transition={{ ...spring, opacity: { duration: 0.25 } }}
      >
        <Navigation activeTab={activeTab} onTabSelect={selectTab} />
      </motion.div>

    </div>
  )
}


export default App
