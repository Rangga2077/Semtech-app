import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type ProjectState = "not_started" | "in_progress" | "submitted";

export interface RecentNote {
  id: string;
  title: string;
  updatedAt: string;
}

/**
 * Dashboard activity outside lesson progress (lesson progress comes from
 * the ProgressProvider). Values come only from recorded activity; when
 * nothing is recorded the UI shows empty states, never invented numbers.
 */
export interface LearnerSnapshot {
  source: "demo" | "cloud";
  minutesThisWeek: number;
  recentNotes: RecentNote[];
  projectStates: Record<string, ProjectState>;
}

export function emptySnapshot(source: LearnerSnapshot["source"]): LearnerSnapshot {
  return {
    source,
    minutesThisWeek: 0,
    recentNotes: [],
    projectStates: {},
  };
}

/**
 * Study sessions, notes and project submissions are recorded from Phase 6;
 * until those features exist there is nothing to load.
 */
export async function getLearnerSnapshot(): Promise<LearnerSnapshot> {
  return emptySnapshot(isSupabaseConfigured() ? "cloud" : "demo");
}
