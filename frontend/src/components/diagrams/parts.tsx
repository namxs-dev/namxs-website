import type { ReactNode } from 'react';
import type { Pt } from './stages';

export const INK = '#1f3c5c';
const MUTED = '#4b5563';
/** Selected box: thicker stroke plus a light tint, so it never relies on colour alone. */
const STRONG = 2;
/** Tint set by class, not attribute, so the hover rule can override it. */
const SELECTED_FILL = 'fill-[#1f3c5c] [fill-opacity:0.06]';
const IDLE_FILL = 'fill-[#1f3c5c] [fill-opacity:0] group-hover:[fill-opacity:0.05]';

/**
 * Shared SVG frame: 1.5px navy strokes at any scale (matches the dock icons), no fills.
 * `interactive` frames hold a set of radio stages, so they are a labelled radiogroup instead of an
 * image, sit on the column's left edge, and let focus rings draw just past the frame.
 */
export function Diagram({ w, h, label, interactive = false, children }: { w: number; h: number; label: string; interactive?: boolean; children: ReactNode }) {
  return (
    <svg
      viewBox={`-2 -2 ${w + 4} ${h + 4}`}
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={label}
      overflow={interactive ? 'visible' : undefined}
      className={`${interactive ? '' : 'mx-auto '}block h-auto w-full tabular-nums [&_*]:[vector-effect:non-scaling-stroke]`}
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

/** Small uppercase muted caption, matching the HTML label style. */
export function Caption({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={12} letterSpacing="0.12em" fill={MUTED} stroke="none" className="uppercase">
      {children}
    </text>
  );
}

export const BOX_RX = 6;
export const FRAME_RX = 10;

/** Rounded box with centred text; pass two strings for two lines. A `frame` encloses other boxes and captions its top-left corner. */
export function Box({ x, y, w, h, text, dashed = false, frame = false, selected }: { x: number; y: number; w: number; h: number; text: string | [string, string]; dashed?: boolean; frame?: boolean; selected?: boolean }) {
  const lines = typeof text === 'string' ? [text] : text;
  const cy = y + h / 2;
  // `selected` given at all means the box is a control: an invisible fill keeps its whole area clickable.
  const fill = selected === undefined ? undefined : selected ? SELECTED_FILL : IDLE_FILL;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={frame ? FRAME_RX : BOX_RX} strokeDasharray={dashed ? '3 4' : undefined} strokeWidth={selected ? STRONG : undefined} className={fill} />
      {frame && (
        <Caption x={x + 11} y={y + 19}>
          {lines.join(' ')}
        </Caption>
      )}
      {!frame && lines.map((t, i) => (
        <Label key={t} x={x + w / 2} y={cy + 4 + (i - (lines.length - 1) / 2) * 14}>
          {t}
        </Label>
      ))}
    </g>
  );
}

/** Straight arrow with an open head at `to`. */
export function Arrow({ from, to, dashed = false, strong = false }: { from: Pt; to: Pt; dashed?: boolean; strong?: boolean }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = (d: number) => `${x2 - 5 * Math.cos(a + d)},${y2 - 5 * Math.sin(a + d)}`;
  return (
    <g strokeWidth={strong ? STRONG : undefined}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? '3 4' : undefined} />
      <polyline points={`${head(0.5)} ${x2},${y2} ${head(-0.5)}`} />
    </g>
  );
}
