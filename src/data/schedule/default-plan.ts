/**
 * Default weekly study plan (7 h 30 min). Day keys follow ISO weekday
 * order, Monday first. Focus labels are translated through the
 * `schedule.focus.*` messages.
 */
export const weekdays = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof weekdays)[number];

export type StudyFocus = "theory" | "electricalMechanical" | "coreSubject" | "simulation" | "review" | "deepStudy" | "project";

export interface PlannedSession {
  day: Weekday;
  minutes: number;
  focus: StudyFocus;
}

export const defaultWeeklyPlan: readonly PlannedSession[] = [
  { day: "mon", minutes: 45, focus: "theory" },
  { day: "tue", minutes: 45, focus: "electricalMechanical" },
  { day: "wed", minutes: 45, focus: "coreSubject" },
  { day: "thu", minutes: 45, focus: "simulation" },
  { day: "fri", minutes: 30, focus: "review" },
  { day: "sat", minutes: 120, focus: "deepStudy" },
  { day: "sun", minutes: 120, focus: "project" },
];

export function weeklyPlanMinutes(plan: readonly PlannedSession[]): number {
  return plan.reduce((sum, session) => sum + session.minutes, 0);
}

/** Map a JS Date to our Monday-first weekday key, in the given time zone. */
export function weekdayOf(date: Date, timeZone: string): Weekday {
  const short = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(date).toLowerCase();
  const key = short.slice(0, 3) as Weekday;
  return weekdays.includes(key) ? key : "mon";
}
