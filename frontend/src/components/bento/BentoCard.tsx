import type { ReactNode } from 'react';

export interface Metric {
  label: string;
  value: string;
  /** Measurement conditions, e.g. hardware or dataset. */
  note?: string;
}

/** Width on sm and up; always full width on mobile. */
export type Span = 'narrow' | 'wide' | 'full';

interface BentoCardProps {
  title: string;
  index?: string;
  status?: string;
  span?: Span;
  metrics?: Metric[];
  children?: ReactNode;
}

// Static strings so Tailwind can see them.
const SPAN: Record<Span, string> = {
  narrow: 'sm:col-span-5 lg:col-span-4',
  wide: 'sm:col-span-7 lg:col-span-8',
  full: 'sm:col-span-12',
};

const LABEL = 'text-xs uppercase tracking-[0.12em] text-[#4b5563]';

/** Static (non-interactive) card: hairline border, flat fill, no shadow. */
export default function BentoCard({ title, index, status, span = 'narrow', metrics, children }: BentoCardProps) {
  return (
    <article className={`${SPAN[span]} min-w-0 flex flex-col gap-3 p-5 rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde]`}>
      {(index || status) && (
        <div className={`flex items-center gap-2 ${LABEL}`}>
          {index && <span className="tabular-nums">{index}</span>}
          {status && <span className="ml-auto">{status}</span>}
        </div>
      )}
      <h3 className="m-0 text-base lg:text-lg font-bold leading-snug break-words text-[#1f3c5c]">{title}</h3>
      {children && <div className="text-sm leading-6 text-[#4b5563]">{children}</div>}
      {metrics && metrics.length > 0 && (
        <dl className="m-0 mt-auto pt-4 border-t border-[#1f3c5c]/25 grid gap-4 font-mono tabular-nums">
          {metrics.map(m => (
            <div key={m.label} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1">
              <dt className={LABEL}>{m.label}</dt>
              <dd className="m-0 text-sm font-bold text-[#1f3c5c]">{m.value}</dd>
              {m.note && <dd className="m-0 col-span-2 text-xs leading-5 text-[#4b5563]">{m.note}</dd>}
            </div>
          ))}
        </dl>
      )}
    </article>
  );
}
