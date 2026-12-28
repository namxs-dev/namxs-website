import type { ReactNode } from 'react';

export interface Metric {
  label: string;
  value: string;
  /** Measurement conditions, e.g. hardware or dataset. */
  note?: string;
  /** In-page link after the note, e.g. to a similar measurement on the reader's device. */
  link?: { href: string; label: string };
}

/** Width on sm and up (12-col grid); always full width on mobile. */
export type Span = 'half' | 'full';

interface BentoCardProps {
  title: string;
  index?: string;
  /** Language or platform, top right. */
  meta?: string;
  /** Small outlined chip, e.g. "In progress". */
  status?: string;
  /** One-line purpose, directly under the title. */
  lead?: string;
  span?: Span;
  /** Heading level; use h4 for cards under a section h3. */
  headingLevel?: 'h3' | 'h4';
  metrics?: Metric[];
  /** Quiet line at the bottom of the card. */
  footer?: string;
  children?: ReactNode;
}

// Static strings so Tailwind can see them.
const SPAN: Record<Span, string> = {
  half: 'sm:col-span-6',
  full: 'sm:col-span-12',
};

const LABEL = 'text-xs uppercase tracking-[0.12em] text-[#4b5563]';

/** Static (non-interactive) card: hairline border, flat fill, no shadow. */
export default function BentoCard({ title, index, meta, status, lead, span = 'full', headingLevel: Heading = 'h3', metrics, footer, children }: BentoCardProps) {
  return (
    <article className={`${SPAN[span]} min-w-0 flex flex-col gap-3 p-4 sm:p-5 rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde]`}>
      {(index || meta || status) && (
        <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${LABEL}`}>
          {index && <span className="whitespace-nowrap tabular-nums">{index}</span>}
          <span className="ml-auto flex items-center gap-2 text-right">
            {meta}
            {status && (
              <span className="rounded-full border border-[#1f3c5c] px-2 py-0.5 normal-case tracking-normal text-[#1f3c5c]">{status}</span>
            )}
          </span>
        </div>
      )}
      <Heading className="m-0 text-base lg:text-lg font-bold leading-snug break-words text-[#1f3c5c]">{title}</Heading>
      {lead && <p className="m-0 text-sm leading-6 text-[#1f3c5c]">{lead}</p>}
      {metrics && metrics.length > 0 && (
        <dl className="m-0 py-4 border-y border-[#1f3c5c]/25 grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] font-mono tabular-nums">
          {metrics.map(m => (
            <div key={m.label} className="flex min-w-0 flex-col gap-1">
              <dt className={LABEL}>{m.label}</dt>
              <dd className="m-0 text-sm font-bold text-[#1f3c5c]">{m.value}</dd>
              {(m.note || m.link) && (
                <dd className="m-0 text-xs leading-5 text-[#4b5563]">
                  {m.note}
                  {m.link && (
                    <>
                      {m.note && ' '}
                      <a href={m.link.href} className="font-sans text-[#1f3c5c] underline underline-offset-2 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]">{m.link.label}</a>
                    </>
                  )}
                </dd>
              )}
            </div>
          ))}
        </dl>
      )}
      {children && <div className="text-sm leading-6 text-[#4b5563]">{children}</div>}
      {footer && <p className={`m-0 mt-auto pt-1 ${LABEL} normal-case tracking-normal`}>{footer}</p>}
    </article>
  );
}
