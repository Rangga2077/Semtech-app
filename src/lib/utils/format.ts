/** Clamp to an integer percentage between 0 and 100. NaN becomes 0. */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.min(100, Math.max(0, value)));
}

/**
 * Format a duration in minutes as "2 h 15 min", "45 min" or "2 h".
 * Units are passed in so the caller can localise them.
 */
export function formatMinutes(totalMinutes: number, units: { hour: string; minute: string }): string {
  const minutes = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} ${units.minute}`;
  if (m === 0) return `${h} ${units.hour}`;
  return `${h} ${units.hour} ${m} ${units.minute}`;
}

/** Percentage of `part` in `whole`, safe for whole = 0. */
export function percentOf(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return clampPercent((part / whole) * 100);
}
