import type { ReactNode } from 'react';

/** Single column on mobile, 12 columns from sm so cards can alternate wide/narrow. */
export default function BentoGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">{children}</div>;
}
