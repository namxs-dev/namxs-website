import BentoCard from '../bento/BentoCard';
import { CONTACT_LEAD, CONTACT_LINKS } from '../../content/contact';

const LINK =
  'inline-block min-h-11 py-2.5 break-words rounded-lg text-[#1f3c5c] underline underline-offset-4 transition-colors hover:bg-[#1f3c5c]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]';

/** Without the scheme, and free to wrap at its slashes instead of mid-word. */
function WrapUrl({ url }: { url: string }) {
  const parts = url.replace('https://', '').split('/');
  return (
    <>
      {parts.map((part, i) => (
        <span key={i} className="inline-block max-w-full break-all underline underline-offset-4">
          {part}
          {i < parts.length - 1 && '/'}
          <wbr />
        </span>
      ))}
    </>
  );
}

export default function ContactPage() {
  return (
    <>
      <p className="col-span-full m-0 text-lg leading-8 text-[#1f3c5c]">{CONTACT_LEAD}</p>
      {CONTACT_LINKS.map(l => (
        <BentoCard key={l.url} title={l.label} span="half">
          <a href={l.url} target="_blank" rel="noopener noreferrer" className={LINK}>
            <WrapUrl url={l.url} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </BentoCard>
      ))}
    </>
  );
}
