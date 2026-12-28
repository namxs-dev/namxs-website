import SnoutMark from './SnoutMark';
import { EDUCATION } from '../content/about';
import { tabHash } from '../tabs';

const TAGLINE = 'Systems software engineer: C++, distributed systems, self-hosted infrastructure';

const ACTION =
  'pointer-events-auto inline-flex min-h-11 items-center justify-center rounded-full border border-[#1f3c5c] px-5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]';

interface BrandHeroProps {
  isHome?: boolean;
}

export default function BrandHero({ isHome = true }: BrandHeroProps) {
  return (
    <div className="relative max-w-full pointer-events-none">
      <div className={`flex flex-col items-center justify-center ${
        isHome ? 'pt-8 pb-10 px-4 sm:px-16 [@media(max-height:519px)]:pt-0' : 'pt-1 pb-0 px-8'
      }`}>
        {isHome && (
          <div className="p-1 relative z-10 -mb-8 [@media(max-height:519px)]:hidden">
            <SnoutMark title="namxs logo" strokeWidth={0.47} className="w-32 h-32 select-none text-[#1f3c5c]" />
          </div>
        )}

        <div className="px-6 pb-2 pt-1 relative z-0">
          <h1 className={`wordmark select-none ${isHome ? '[@media(max-height:519px)]:my-3 [@media(max-height:519px)]:text-[36px]' : 'my-2 text-[28px] lg:my-3 lg:text-[40px] [@media(max-height:499px)]:my-0 [@media(max-height:499px)]:text-[22px]'}`}>
            {isHome ? 'namxs' : (
              <a
                href={tabHash('home')}
                aria-label="namxs, go to Home"
                className="pointer-events-auto relative block rounded-lg transition-transform duration-150 after:absolute after:-inset-x-2 after:-inset-y-1 after:content-[''] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f3c5c]"
              >
                namxs
              </a>
            )}
          </h1>
        </div>

        {isHome && (
          <>
            <p className="mx-auto -mt-4 max-w-[36ch] sm:max-w-[48ch] text-center text-balance text-sm leading-snug text-[#1f3c5c] [@media(max-height:519px)]:mt-0">{TAGLINE}</p>
            <p className="m-0 mt-3 text-center text-xs tabular-nums text-[#4b5563] [@media(max-height:519px)]:hidden">
              {EDUCATION.course}, {EDUCATION.school}, {EDUCATION.dates}
            </p>
            <div className="mt-7 mb-4 flex flex-col gap-3 sm:flex-row [@media(max-height:519px)]:mt-3 [@media(max-height:339px)]:hidden">
              <a href={tabHash('projects')} className={`${ACTION} bg-[#1f3c5c] text-[#f9f4e8] hover:bg-[#2b4d73]`}>View projects</a>
              <a href={tabHash('chess')} className={`${ACTION} text-[#1f3c5c] hover:bg-[#1f3c5c]/5`}>Play my chess engine</a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
