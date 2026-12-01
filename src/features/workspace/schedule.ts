import { defaultWeeklyPlan, weekdays, weeklyPlanMinutes, type PlannedSession, type Weekday } from "@/data/schedule/default-plan";
import type { StudyPlan, StudySession } from "./types";

/**
 * Weekly schedule arithmetic. Weeks run Monday to Sunday in the learner's
 * own time zone. Nothing here counts streaks or missed days: a week is
 * summarised by what was done, never by what was not.
 */

export function defaultPlan(): StudyPlan {
  return { goalMinutes: weeklyPlanMinutes(defaultWeeklyPlan), sessions: [...defaultWeeklyPlan] };
}

export function effectivePlan(plan: StudyPlan | null): StudyPlan {
  return plan ?? defaultPlan();
}

/** Calendar date (YYYY-MM-DD) of an instant in a time zone. */
export function localDate(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(instant);
}

/** Monday-first weekday of a calendar date (YYYY-MM-DD). */
export function weekdayOfDate(date: string): Weekday {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return weekdays[(day + 6) % 7]!;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The Monday (YYYY-MM-DD) of the week containing `date`. */
export function weekStart(date: string): string {
  return addDays(date, -weekdays.indexOf(weekdayOfDate(date)));
}

export interface DaySummary {
  day: Weekday;
  date: string;
  planned: PlannedSession[];
  /** For each planned session, whether a logged session of the same focus covers it. */
  plannedDone: boolean[];
  sessions: StudySession[];
  loggedMinutes: number;
}

export interface WeekSummary {
  start: string;
  goalMinutes: number;
  loggedMinutes: number;
  /** 0–100, capped (going over the goal is fine, it just shows as 100). */
  percent: number;
  days: DaySummary[];
}

export function summarizeWeek(plan: StudyPlan, sessions: StudySession[], start: string, timeZone: string): WeekSummary {
  const days = weekdays.map((day, index): DaySummary => {
    const date = addDays(start, index);
    const daySessions = sessions
      .filter((s) => localDate(new Date(s.startedAt), timeZone) === date)
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
    const planned = plan.sessions.filter((p) => p.day === day);
    // Match each planned session to a different logged session with the same focus.
    const unused = [...daySessions];
    const plannedDone = planned.map((p) => {
      const match = unused.findIndex((s) => s.activity === p.focus);
      if (match === -1) return false;
      unused.splice(match, 1);
      return true;
    });
    return { day, date, planned, plannedDone, sessions: daySessions, loggedMinutes: daySessions.reduce((n, s) => n + s.minutes, 0) };
  });
  const loggedMinutes = days.reduce((n, d) => n + d.loggedMinutes, 0);
  const percent = plan.goalMinutes > 0 ? Math.min(100, Math.round((loggedMinutes / plan.goalMinutes) * 100)) : 0;
  return { start, goalMinutes: plan.goalMinutes, loggedMinutes, percent, days };
}

/** Logged minutes for the `count` weeks up to and including the week of `today`, oldest first. */
export function weeklyHistory(sessions: StudySession[], today: string, timeZone: string, count: number): { start: string; minutes: number }[] {
  const current = weekStart(today);
  const starts = Array.from({ length: count }, (_, i) => addDays(current, -7 * (count - 1 - i)));
  return starts.map((start) => {
    const end = addDays(start, 7);
    const minutes = sessions
      .filter((s) => {
        const date = localDate(new Date(s.startedAt), timeZone);
        return date >= start && date < end;
      })
      .reduce((n, s) => n + s.minutes, 0);
    return { start, minutes };
  });
}

/** Planned sessions from today onward this week that are not yet covered, in order. */
export function upcomingSessions(week: WeekSummary, today: string): { date: string; day: Weekday; session: PlannedSession }[] {
  return week.days
    .filter((d) => d.date >= today)
    .flatMap((d) => d.planned.map((session, i) => ({ date: d.date, day: d.day, session, done: d.plannedDone[i] })))
    .filter((entry) => !entry.done)
    .map(({ date, day, session }) => ({ date, day, session }));
}

/** An ISO timestamp at local noon of `date` (used when logging a session for another day). */
export function noonOn(date: string, now: Date, timeZone: string): string {
  if (date === localDate(now, timeZone)) return now.toISOString();
  // Noon UTC is the same calendar date in every time zone from UTC−11 to UTC+11.
  return `${date}T12:00:00.000Z`;
}
