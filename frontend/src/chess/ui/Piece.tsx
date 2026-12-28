import type { Colour, PieceType } from './fen';

/*
 * Line-art pieces on a 24-unit square. The paths are adapted from lucide's chess icons
 * (ISC licence, copyright Lucide Contributors, https://lucide.dev/license), which match the dock icons; their open parts are
 * closed here so that each piece has a silhouette to fill.
 */
interface Shape {
  body: string; // Filled and outlined
  lines?: string; // Outline only, outside the silhouette
  detail?: string; // Inside the silhouette, so drawn light on a black piece
}

const BASE = 'M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z';
const WIDE_BASE = 'M4 20a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z';
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

const SHAPES: Record<PieceType, Shape> = {
  k: {
    body: `M6.7 18l-1-1C4.35 15.682 3 14.09 3 12a5 5 0 0 1 4.95-5c1.584 0 2.7.455 4.05 1.818C13.35 7.455 14.466 7 16.05 7A5 5 0 0 1 21 12c0 2.082-1.359 3.673-2.7 5l-1 1z${WIDE_BASE}`,
    lines: 'M12 2v6.8M9.5 4h5',
    detail: 'M12 10v6M7 18h10',
  },
  q: {
    body: `M7 18L4 9l1.6-.8 2.6 3.4a1 1 0 0 0 1.75-.33L11.5 6h1l1.55 5.3a1 1 0 0 0 1.75.33l2.6-3.4L20 9l-3 9z${WIDE_BASE}${circle(12, 4, 2)}${circle(4, 7, 2)}${circle(20, 7, 2)}`,
    detail: 'M7.5 18h9M7.6 15h8.8',
  },
  r: {
    body: `M6 2h3.3v2.5h5.4V2H18v5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM8 9h8l1 9H7z${BASE}`,
    detail: 'M8.5 9h7M7.5 18h9',
  },
  b: {
    body: `M9 18c-1.5-.615-3-2.461-3-4.923C6 8.77 9.5 5.5 12 4c2.5 1.5 6 4.769 6 9.077 0 2.462-1.5 4.308-3 4.923z${BASE}${circle(12, 2.6, 1.4)}`,
    detail: 'M15.5 7.5L11.5 12M9 18h6',
  },
  n: {
    body: `M16.5 18c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456L7 18z${BASE}`,
    lines: 'M15 5l1.4-1.4M17 8l1.5-1.5',
    detail: 'M9.7 12.2l-1.2 2.6M7.5 18h8.5M9.5 6.5h.01',
  },
  p: {
    // Shorter than the others, so that the back rank stands out
    body: `M9.8 11h4.4L16 18H8z${BASE}${circle(12, 7.5, 3.5)}`,
    lines: 'M8 11h8',
    detail: 'M7.5 18h9',
  },
};

const NAVY = '#1f3c5c';
const CREAM = '#fffdf6';

/** A decorative piece: whatever holds it carries the name. */
export function PieceIcon({ type, colour, className }: { type: PieceType; colour: Colour; className: string }) {
  const { body, lines, detail } = SHAPES[type];
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={body} fill={colour === 'w' ? CREAM : NAVY} />
      {lines && <path d={lines} />}
      {detail && <path d={detail} stroke={colour === 'w' ? NAVY : CREAM} strokeWidth={1.1} />}
    </svg>
  );
}
