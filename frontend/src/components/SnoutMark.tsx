import { motion } from 'framer-motion';

interface SnoutMarkProps {
  className?: string;
  /** Stroke width in viewBox units (24 = full size). 1.5 matches the dock icons at 24px. */
  strokeWidth?: number;
  /** Accessible name. Omit when the mark is decorative. */
  title?: string;
  /** Draw the outline on at mount. */
  draw?: boolean;
  drawDuration?: number;
}

const BODY = 'M3 13.5C3 8 7 4.5 12 4.5S21 8 21 13.5C21 16.6 19 18.5 16 18.5H8C5 18.5 3 16.6 3 13.5Z';

export default function SnoutMark({
  className,
  strokeWidth = 1.5,
  title,
  draw = false,
  drawDuration = 0.3,
}: SnoutMarkProps) {
  const transition = { duration: drawDuration, ease: 'easeOut' as const };
  const outline = draw
    ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition }
    : {};
  // Nostrils are solid; fade them in during draw-on
  const nostril = draw
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition }
    : {};

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <motion.path d={BODY} {...outline} />
      <motion.rect x="6.9" y="9.45" width="3.4" height="5.7" rx="1.7" fill="currentColor" stroke="none" {...nostril} />
      <motion.rect x="13.7" y="9.45" width="3.4" height="5.7" rx="1.7" fill="currentColor" stroke="none" {...nostril} />
    </svg>
  );
}
