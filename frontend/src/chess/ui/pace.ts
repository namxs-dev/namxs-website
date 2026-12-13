/** Bounds of the randomised minimum time an engine reply takes to appear. */
export const PACE_MIN_MS = 600;
export const PACE_MAX_MS = 1200;

/**
 * How much longer to wait before revealing a move whose turn started `elapsedMs` ago,
 * so it appears no sooner than a random minimum in [PACE_MIN_MS, PACE_MAX_MS). Never negative.
 */
export function paceDelay(elapsedMs: number, random: () => number = Math.random): number {
  const minimum = PACE_MIN_MS + (PACE_MAX_MS - PACE_MIN_MS) * random();
  return Math.max(0, minimum - elapsedMs);
}
