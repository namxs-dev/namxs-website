interface SnoutMarkProps {
  className?: string;
  /** Stroke width in viewBox units (24 = full size). 1.5 matches the dock icons at 24px. */
  strokeWidth?: number;
  /** Accessible name. */
  title: string;
}

/** The logo mark. Its outline draws on when it appears. */
export default function SnoutMark({ className, strokeWidth = 1.5, title }: SnoutMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role="img"
      aria-label={title}
      focusable="false"
    >
      {/* pathLength makes the dash as long as the outline, whatever its real length */}
      <path
        d="M3 13.5C3 8 7 4.5 12 4.5S21 8 21 13.5C21 16.6 19 18.5 16 18.5H8C5 18.5 3 16.6 3 13.5Z"
        pathLength={1}
        strokeDasharray={1}
        className="animate-draw-on"
      />
      <g fill="currentColor" stroke="none" className="animate-fade-in">
        <rect x="6.9" y="9.45" width="3.4" height="5.7" rx="1.7" />
        <rect x="13.7" y="9.45" width="3.4" height="5.7" rx="1.7" />
      </g>
    </svg>
  );
}
