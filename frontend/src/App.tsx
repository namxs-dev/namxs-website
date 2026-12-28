import BrandHero from './components/BrandHero'
import Navigation from './components/Navigation'
import { BENCH_HASH, pageTitle, tabFromHash, tabHash, type TabId } from './tabs'
import ContentArea from './components/ContentArea'

import { useState, useLayoutEffect, useRef, useEffect } from 'react'

const FADE_MS = 150; // Matches --animate-fade-in in index.css
const SLIDE_MS = 500;

function App() {
  // The first two also measure real rendered heights before the first paint
  const brandHeroRef = useRef<HTMLDivElement>(null);
  const navRef       = useRef<HTMLDivElement>(null);
  const sheetRef     = useRef<HTMLDivElement>(null);
  const heroHadFocus = useRef(false); // When the last tab change began
  // `leaving` is the tab whose sheet still fades out after Home was opened
  const [view, setView] = useState<{ tab: TabId; leaving: TabId | null }>(() => ({ tab: tabFromHash(location.hash), leaving: null }));
  // From the benchmark link until the Chess tab has shown its benchmark
  const [benchRequested, setBenchRequested] = useState(() => location.hash === BENCH_HASH);
  const [sliding, setSliding] = useState(false);

  useEffect(() => {
    let slideTimer = 0;
    // Reduced to the plain Chess link at once, so following it again is a new hash change
    const settleBenchHash = () => {
      if (location.hash === BENCH_HASH) history.replaceState(history.state, '', tabHash('chess'));
    };
    const follow = () => {
      const tab = tabFromHash(location.hash);
      heroHadFocus.current = brandHeroRef.current?.contains(document.activeElement) ?? false;
      setView((v) => ({ tab, leaving: tab === 'home' && v.tab !== 'home' ? v.tab : null }));
      setBenchRequested(location.hash === BENCH_HASH);
      settleBenchHash();
      // Only tab changes slide; resize and font re-measures snap.
      setSliding(true);
      window.clearTimeout(slideTimer);
      slideTimer = window.setTimeout(() => setSliding(false), SLIDE_MS);
    };
    settleBenchHash(); // Page load: the state above already holds it
    window.addEventListener('hashchange', follow);
    return () => {
      window.removeEventListener('hashchange', follow);
      window.clearTimeout(slideTimer);
    };
  }, []);

  useEffect(() => {
    if (!view.leaving) return;
    const timer = window.setTimeout(() => setView((v) => ({ ...v, leaving: null })), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [view.leaving]);

  useEffect(() => {
    document.title = pageTitle(view.tab);
    // The hero's links go away with the tab change; without this, keyboard focus goes with them
    if (!heroHadFocus.current) return;
    heroHadFocus.current = false;
    const next = view.tab === 'home' ? navRef.current?.querySelector<HTMLElement>('[aria-current]') : sheetRef.current?.querySelector<HTMLElement>('[role=region]');
    next?.focus({ preventScroll: true });
  }, [view.tab]);

  const [dims, setDims] = useState({ vw: 1280, vh: 800, heroH: 180, navH: 60 });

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

  const isHome = view.tab === 'home';
  const sheetTab = isHome ? view.leaving : view.tab;
  const slide = sliding ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none' : '';
  const { vw, vh, heroH, navH } = dims;
  const short = vh < 500;

  // ── Home state ──────────────────────────────────────────────
  // Slightly above vertical centre (~44% of vh) — proportional on all screens.
  // Clamped so that the nav stays on screen when zoomed in far
  const heroHomeY = Math.max(0, (vh - heroH) / 2 - vh * 0.06);
  const navHomeY  = Math.min(heroHomeY + heroH - 16, vh - navH - 8); // pulled up to overlap padding

  // ── Tab state ───────────────────────────────────────────────
  const heroTabY = 4;                   // hero tucked closer to top
  const navTabY  = vh - navH - (short ? 8 : 16);      // nav 16 px from bottom

  // Content area sits between the two fixed elements in tab state
  const contentTop    = heroTabY + heroH + 4;   // 4 px below hero bottom
  const contentBottom = navH + (short ? 16 : 24) + (vw < 640 ? 8 : 0);              // 8 px above nav top

  const sheetMaxH = Math.max(0, vh - contentTop - contentBottom);

  // On the way Home the hero grows; the sheet fades out where it was
  const [sheet, setSheet] = useState({ top: contentTop, height: sheetMaxH });
  if (!isHome && (sheet.top !== contentTop || sheet.height !== sheetMaxH)) setSheet({ top: contentTop, height: sheetMaxH });

  return (
    <div className="relative w-full h-[100dvh] bg-[#f9f4e8] overflow-hidden text-[#1f3c5c] font-sans">
      <main>
        {/* ── Brand Hero ───────────────────────────────────────── */}
        {/* Fixed + y-transform: slides between centred (home) and near-top (tab).
            Never participates in flex flow, so nothing can displace it. */}
        <div
          ref={brandHeroRef}
          className={`fixed top-0 left-0 right-0 z-10 flex justify-center pointer-events-none ${slide}`}
          style={{ transform: `translateY(${isHome ? heroHomeY : heroTabY}px)` }}
        >
          <BrandHero isHome={isHome} />
        </div>

        {/* ── Content Area ─────────────────────────────────────── */}
        {/* One sheet, always the full available height. It fades only when entering or
            leaving Home; between tabs only its inner content fades in. */}
        {sheetTab && sheetTab !== 'home' && (
          <div
            ref={sheetRef}
            className={`fixed z-10 left-1/2 -translate-x-1/2 w-[calc(100vw-1rem)] sm:w-[calc(100vw-2rem)] max-w-5xl flex flex-col overflow-hidden bg-[#f9f4e8] border border-[#1f3c5c]/20 shadow-[0_8px_28px_rgba(31,60,92,0.10)] animate-fade-in transition-opacity duration-150 motion-reduce:transition-none ${short ? 'rounded-[1.75rem]' : 'rounded-[2rem] sm:rounded-[3rem]'} ${isHome ? 'opacity-0 pointer-events-none' : ''}`}
            style={sheet}
          >
            <div key={sheetTab} className="flex min-h-0 flex-1 flex-col animate-fade-in">
              <ContentArea activeTab={sheetTab} benchRequested={benchRequested} onBenchShown={() => setBenchRequested(false)} />
            </div>
          </div>
        )}
      </main>

      {/* ── Navigation ───────────────────────────────────────── */}
      {/* Fixed + y-transform: slides between just-below-hero (home) and near-bottom (tab).
          Because it's fixed, content area mounting/unmounting cannot affect its position. */}
      <div
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-20 flex justify-center pointer-events-none animate-fade-in ${slide}`}
        style={{ transform: `translateY(${isHome ? navHomeY : navTabY}px)` }}
      >
        <Navigation activeTab={view.tab} />
      </div>

    </div>
  )
}


export default App
