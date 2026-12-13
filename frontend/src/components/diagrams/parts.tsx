import type { ReactNode } from 'react';

export const INK = '#1f3c5c';
type Pt = readonly [number, number];

/** Shared SVG frame: 1.5px navy strokes at any scale (matches the dock icons), no fills. */
export function Diagram({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return (
    <svg
      viewBox={`-2 -2 ${w + 4} ${h + 4}`}
      role="img"
      aria-label={label}
      className="mx-auto block h-auto w-full [&_*]:[vector-effect:non-scaling-stroke]"
      style={{ maxWidth: w + 4 }}
      fill="none"
      stroke={INK}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function Label({ x, y, anchor = 'middle', children }: { x: number; y: number; anchor?: 'start' | 'middle'; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={12} fill={INK} stroke="none">
      {children}
    </text>
  );
}

/** Rounded box with centred text; pass two strings for two lines. */
export function Box({ x, y, w, h, text, dashed = false }: { x: number; y: number; w: number; h: number; text: string | [string, string]; dashed?: boolean }) {
  const lines = typeof text === 'string' ? [text] : text;
  const cy = y + h / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} strokeDasharray={dashed ? '3 4' : undefined} />
      {lines.map((t, i) => (
        <Label key={t} x={x + w / 2} y={cy + 4 + (i - (lines.length - 1) / 2) * 14}>
          {t}
        </Label>
      ))}
    </g>
  );
}

/** Straight arrow with an open head at `to`. */
export function Arrow({ from, to, dashed = false }: { from: Pt; to: Pt; dashed?: boolean }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = (d: number) => `${x2 - 5 * Math.cos(a + d)},${y2 - 5 * Math.sin(a + d)}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? '3 4' : undefined} />
      <polyline points={`${head(0.5)} ${x2},${y2} ${head(-0.5)}`} />
    </g>
  );
}
