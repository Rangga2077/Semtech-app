import { z } from "zod";
import { weekdays, type PlannedSession, type StudyFocus } from "@/data/schedule/default-plan";

/**
 * Learner workspace data (Phase 6): notes, bookmarks, project work, study
 * sessions and the weekly plan. Stored in Supabase for signed-in learners
 * (RLS) and in this browser in demo mode. The same types and validation
 * are used for both.
 */

export const STUDY_FOCUSES = ["theory", "electricalMechanical", "coreSubject", "simulation", "review", "deepStudy", "project"] as const satisfies readonly StudyFocus[];
export const ACTIVITIES = [...STUDY_FOCUSES, "other"] as const;
export type Activity = (typeof ACTIVITIES)[number];

export const LIMITS = {
  noteTitle: 200,
  noteContent: 100_000,
  tags: 20,
  tagChars: 40,
  projectWork: 100_000,
  reflection: 20_000,
  sessionNote: 500,
  sessionMinutes: 1440,
  planSessions: 21,
  goalMinutes: 10_080,
} as const;

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(100);
const isoDate = z.iso.datetime({ offset: true });

// --- Notes -------------------------------------------------------------------

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  lessonSlug: string | null;
  createdAt: string;
  updatedAt: string;
}

export const noteInputSchema = z.object({
  /** Absent for a new note. */
  id: z.uuid().optional(),
  title: z.string().trim().min(1).max(LIMITS.noteTitle),
  content: z.string().max(LIMITS.noteContent),
  tags: z.array(z.string().trim().toLowerCase().min(1).max(LIMITS.tagChars)).max(LIMITS.tags).transform((tags) => [...new Set(tags)]),
  lessonSlug: slug.nullable(),
  /** updated_at the editor started from; a different stored value means a conflict. */
  expectedUpdatedAt: z.string().nullable(),
});
export type NoteInput = z.input<typeof noteInputSchema>;

/** "tag one, Tag two ,," → ["tag one", "tag two"] */
export function parseTags(raw: string): string[] {
  return [...new Set(raw.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, LIMITS.tags);
}

// --- Bookmarks -----------------------------------------------------------------

export type BookmarkKind = "resource" | "lesson";

export interface Bookmark {
  kind: BookmarkKind;
  /** Resource URL or lesson slug. */
  target: string;
  createdAt: string;
}

export const bookmarkInputSchema = z.object({
  kind: z.enum(["resource", "lesson"]),
  target: z.string().min(1).max(500),
  on: z.boolean(),
});

export function bookmarkKey(kind: BookmarkKind, target: string): string {
  return `${kind}:${target}`;
}

// --- Projects ------------------------------------------------------------------

export type ProjectStatus = "draft" | "submitted";

export interface ProjectWork {
  projectSlug: string;
  completedTasks: string[];
  work: string;
  reflection: string;
  status: ProjectStatus;
  submittedAt: string | null;
  updatedAt: string;
}

export const projectWorkInputSchema = z.object({
  projectSlug: slug,
  completedTasks: z.array(z.string().max(60)).max(50),
  work: z.string().max(LIMITS.projectWork),
  reflection: z.string().max(LIMITS.reflection),
  status: z.enum(["draft", "submitted"]),
  /** updatedAt the editor started from (null: never saved). A different stored value means a conflict. */
  expectedUpdatedAt: z.string().nullable(),
});
export type ProjectWorkInput = z.infer<typeof projectWorkInputSchema>;

// --- Study sessions and plan -------------------------------------------------

export interface StudySession {
  id: string;
  startedAt: string;
  minutes: number;
  activity: Activity;
  note: string;
}

export const sessionInputSchema = z.object({
  startedAt: isoDate,
  minutes: z.number().int().min(1).max(LIMITS.sessionMinutes),
  activity: z.enum(ACTIVITIES),
  note: z.string().trim().max(LIMITS.sessionNote),
});
export type SessionInput = z.infer<typeof sessionInputSchema>;

export interface StudyPlan {
  goalMinutes: number;
  sessions: PlannedSession[];
}

export const planSchema = z.object({
  goalMinutes: z.number().int().min(0).max(LIMITS.goalMinutes),
  sessions: z
    .array(z.object({ day: z.enum(weekdays), minutes: z.number().int().min(5).max(600), focus: z.enum(STUDY_FOCUSES) }))
    .max(LIMITS.planSessions),
});

// --- Store-wide ----------------------------------------------------------------

export interface WorkspaceData {
  notes: Note[];
  bookmarks: Bookmark[];
  projects: Record<string, ProjectWork>;
  sessions: StudySession[];
  /** Null until the learner changes it: the default plan applies. */
  plan: StudyPlan | null;
}

export function emptyWorkspace(): WorkspaceData {
  return { notes: [], bookmarks: [], projects: {}, sessions: [], plan: null };
}

export type MutationFailure = "invalid" | "unauthenticated" | "unavailable" | "not-found" | "conflict" | "device-error";

/** On "conflict", `latest` is the stored version the write would have overwritten. */
export type MutationResult<T> = { ok: true; data: T } | { ok: false; reason: MutationFailure; latest?: T };

/** The workspace's write operations. Implemented for the browser and for Supabase. */
export interface WorkspaceBackend {
  saveNote(input: NoteInput): Promise<MutationResult<Note>>;
  deleteNote(id: string): Promise<MutationResult<null>>;
  setBookmark(input: { kind: BookmarkKind; target: string; on: boolean }): Promise<MutationResult<Bookmark | null>>;
  saveProjectWork(input: ProjectWorkInput): Promise<MutationResult<ProjectWork>>;
  logSession(input: SessionInput): Promise<MutationResult<StudySession>>;
  deleteSession(id: string): Promise<MutationResult<null>>;
  savePlan(plan: StudyPlan): Promise<MutationResult<StudyPlan>>;
}
