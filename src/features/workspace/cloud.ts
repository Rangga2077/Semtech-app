import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { defaultWeeklyPlan, type PlannedSession } from "@/data/schedule/default-plan";
import { projects } from "@/data/projects/projects";
import { contentId } from "@/features/curriculum/ids";
import { lessonIndex } from "@/features/curriculum/catalog";
import { library } from "@/features/resources/library";
import {
  planSchema,
  type Activity,
  type Bookmark,
  type BookmarkKind,
  type MutationResult,
  type Note,
  type ProjectWork,
  type ProjectWorkInput,
  type SessionInput,
  type StudyPlan,
  type StudySession,
  type WorkspaceData,
} from "./types";

/**
 * Supabase side of the workspace. Every function receives the signed-in
 * user's client, so RLS limits reads and writes to the user's own rows.
 * Content rows are referenced by deterministic ids derived from slugs/URLs.
 */

const lessonSlugById = new Map(lessonIndex.map((l) => [contentId.lesson(l.slug), l.slug]));
const resourceUrlById = new Map(library.map((r) => [contentId.resource(r.url), r.url]));
const projectSlugById = new Map(projects.map((p) => [contentId.project(p.slug), p.slug]));

const activityToDb: Record<Activity, string> = {
  theory: "theory",
  electricalMechanical: "electrical_mechanical",
  coreSubject: "core_subject",
  simulation: "simulation",
  review: "review",
  deepStudy: "deep_study",
  project: "project",
  other: "other",
};
const activityFromDb = new Map(Object.entries(activityToDb).map(([k, v]) => [v, k as Activity]));

interface NoteRow {
  id: string;
  title: string;
  content: string;
  tags: string[];
  lesson_id: string | null;
  created_at: string;
  updated_at: string;
}
const NOTE_COLUMNS = "id, title, content, tags, lesson_id, created_at, updated_at";

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    tags: row.tags ?? [],
    lessonSlug: row.lesson_id ? (lessonSlugById.get(row.lesson_id) ?? null) : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

interface SubmissionRow {
  project_id: string;
  submission_content: string;
  completed_tasks: string[];
  reflection: string;
  status: string;
  submitted_at: string | null;
  updated_at: string;
}
const SUBMISSION_COLUMNS = "project_id, submission_content, completed_tasks, reflection, status, submitted_at, updated_at";

function toProjectWork(row: SubmissionRow): ProjectWork | null {
  const projectSlug = projectSlugById.get(row.project_id);
  if (!projectSlug) return null;
  return {
    projectSlug,
    completedTasks: row.completed_tasks ?? [],
    work: row.submission_content,
    reflection: row.reflection ?? "",
    status: row.status === "draft" ? "draft" : "submitted",
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

interface SessionRow {
  id: string;
  started_at: string;
  duration_minutes: number;
  activity_type: string;
  note: string | null;
}

function toSession(row: SessionRow): StudySession {
  return { id: row.id, startedAt: row.started_at, minutes: row.duration_minutes, activity: activityFromDb.get(row.activity_type) ?? "other", note: row.note ?? "" };
}

function toPlan(goal: number, raw: unknown): StudyPlan {
  const parsed = planSchema.safeParse({ goalMinutes: goal, sessions: raw ?? defaultWeeklyPlan });
  return parsed.success ? (parsed.data as StudyPlan) : { goalMinutes: goal, sessions: [...defaultWeeklyPlan] };
}

/** Everything the workspace needs, loaded in parallel. Null if Supabase could not be read. */
export async function loadCloudWorkspace(supabase: SupabaseClient, userId: string): Promise<WorkspaceData | null> {
  try {
    const since = new Date(Date.now() - 120 * 86_400_000).toISOString();
    const [notes, bookmarks, submissions, sessions, prefs] = await Promise.all([
      supabase.from("notes").select(NOTE_COLUMNS).order("updated_at", { ascending: false }).limit(500),
      supabase.from("bookmarks").select("resource_id, lesson_id, created_at").order("created_at", { ascending: false }),
      supabase.from("project_submissions").select(SUBMISSION_COLUMNS),
      supabase.from("study_sessions").select("id, started_at, duration_minutes, activity_type, note").gte("started_at", since).order("started_at", { ascending: false }).limit(1000),
      supabase.from("user_preferences").select("weekly_goal_minutes, weekly_plan").eq("user_id", userId).maybeSingle(),
    ]);
    if (notes.error || bookmarks.error || submissions.error || sessions.error || prefs.error) return null;

    const bookmarkList: Bookmark[] = [];
    for (const row of bookmarks.data ?? []) {
      const url = row.resource_id ? resourceUrlById.get(row.resource_id as string) : undefined;
      const lesson = row.lesson_id ? lessonSlugById.get(row.lesson_id as string) : undefined;
      if (url) bookmarkList.push({ kind: "resource", target: url, createdAt: row.created_at as string });
      else if (lesson) bookmarkList.push({ kind: "lesson", target: lesson, createdAt: row.created_at as string });
    }

    const projectMap: Record<string, ProjectWork> = {};
    for (const row of (submissions.data ?? []) as SubmissionRow[]) {
      const work = toProjectWork(row);
      if (work) projectMap[work.projectSlug] = work;
    }

    return {
      notes: ((notes.data ?? []) as NoteRow[]).map(toNote),
      bookmarks: bookmarkList,
      projects: projectMap,
      sessions: ((sessions.data ?? []) as SessionRow[]).map(toSession),
      plan: prefs.data ? toPlan(prefs.data.weekly_goal_minutes as number, prefs.data.weekly_plan) : null,
    };
  } catch {
    return null;
  }
}

// --- writes ----------------------------------------------------------------------

type Fields = { title: string; content: string; tags: string[]; lessonSlug: string | null };

export async function saveCloudNote(
  supabase: SupabaseClient,
  { id, expectedUpdatedAt, ...fields }: Fields & { id?: string; expectedUpdatedAt: string | null },
): Promise<MutationResult<Note>> {
  const row = { title: fields.title, content: fields.content, tags: fields.tags, lesson_id: fields.lessonSlug ? contentId.lesson(fields.lessonSlug) : null };
  try {
    if (!id) {
      const { data, error } = await supabase.from("notes").insert(row).select(NOTE_COLUMNS).single();
      return error || !data ? { ok: false, reason: "unavailable" } : { ok: true, data: toNote(data as NoteRow) };
    }
    let query = supabase.from("notes").update(row).eq("id", id);
    if (expectedUpdatedAt !== null) query = query.eq("updated_at", expectedUpdatedAt);
    const { data, error } = await query.select(NOTE_COLUMNS);
    if (error) return { ok: false, reason: "unavailable" };
    if (data && data.length > 0) return { ok: true, data: toNote(data[0] as NoteRow) };
    // Nothing updated: either the note changed since the editor loaded it, or it is gone.
    const latest = await supabase.from("notes").select(NOTE_COLUMNS).eq("id", id).maybeSingle();
    if (latest.error) return { ok: false, reason: "unavailable" };
    return latest.data ? { ok: false, reason: "conflict", latest: toNote(latest.data as NoteRow) } : { ok: false, reason: "not-found" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function deleteCloudNote(supabase: SupabaseClient, id: string): Promise<MutationResult<null>> {
  try {
    const { data, error } = await supabase.from("notes").delete().eq("id", id).select("id");
    if (error) return { ok: false, reason: "unavailable" };
    return data && data.length > 0 ? { ok: true, data: null } : { ok: false, reason: "not-found" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function setCloudBookmark(
  supabase: SupabaseClient,
  { kind, target, on }: { kind: BookmarkKind; target: string; on: boolean },
): Promise<MutationResult<Bookmark | null>> {
  const column = kind === "resource" ? "resource_id" : "lesson_id";
  const id = kind === "resource" ? contentId.resource(target) : contentId.lesson(target);
  try {
    if (!on) {
      const { error } = await supabase.from("bookmarks").delete().eq(column, id);
      return error ? { ok: false, reason: "unavailable" } : { ok: true, data: null };
    }
    const row: { resource_id: string | null; lesson_id: string | null } =
      kind === "resource" ? { resource_id: id, lesson_id: null } : { resource_id: null, lesson_id: id };
    const { data, error } = await supabase.from("bookmarks").insert(row).select("created_at").single();
    if (error?.code === "23505") return { ok: true, data: { kind, target, createdAt: new Date().toISOString() } }; // already bookmarked
    if (error?.code === "23503") return { ok: false, reason: "unavailable" }; // content not seeded yet
    if (error || !data) return { ok: false, reason: "unavailable" };
    return { ok: true, data: { kind, target, createdAt: data.created_at as string } };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function saveCloudProjectWork(supabase: SupabaseClient, input: ProjectWorkInput): Promise<MutationResult<ProjectWork>> {
  const projectId = contentId.project(input.projectSlug);
  try {
    const existing = await supabase.from("project_submissions").select(SUBMISSION_COLUMNS).eq("project_id", projectId).maybeSingle();
    if (existing.error) return { ok: false, reason: "unavailable" };
    const stored = existing.data as SubmissionRow | null;
    // Changed since the editor loaded it (another tab or device): let the learner choose.
    if (stored && stored.updated_at !== input.expectedUpdatedAt) {
      const latest = toProjectWork(stored);
      return latest ? { ok: false, reason: "conflict", latest } : { ok: false, reason: "unavailable" };
    }
    const submittedAt =
      input.status === "submitted" ? (stored && stored.status !== "draft" && stored.submitted_at ? stored.submitted_at : new Date().toISOString()) : null;
    // Only these columns are updatable by clients (score never is).
    const fields = { submission_content: input.work, completed_tasks: input.completedTasks, reflection: input.reflection, status: input.status, submitted_at: submittedAt };
    const result = stored
      ? await supabase.from("project_submissions").update(fields).eq("project_id", projectId).eq("updated_at", stored.updated_at).select(SUBMISSION_COLUMNS).maybeSingle()
      : await supabase.from("project_submissions").insert({ project_id: projectId, ...fields }).select(SUBMISSION_COLUMNS).single();
    if (result.error?.code === "23505") return { ok: false, reason: "unavailable" }; // created elsewhere a moment ago; the retry reports the conflict
    if (result.error) return { ok: false, reason: "unavailable" };
    if (!result.data) {
      // The row changed between the read and the update.
      const latest = await supabase.from("project_submissions").select(SUBMISSION_COLUMNS).eq("project_id", projectId).maybeSingle();
      const work = latest.data ? toProjectWork(latest.data as SubmissionRow) : null;
      return work ? { ok: false, reason: "conflict", latest: work } : { ok: false, reason: "unavailable" };
    }
    const work = toProjectWork(result.data as SubmissionRow);
    return work ? { ok: true, data: work } : { ok: false, reason: "unavailable" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function logCloudSession(supabase: SupabaseClient, input: SessionInput): Promise<MutationResult<StudySession>> {
  try {
    const { data, error } = await supabase
      .from("study_sessions")
      .insert({ started_at: input.startedAt, duration_minutes: input.minutes, activity_type: activityToDb[input.activity], note: input.note })
      .select("id, started_at, duration_minutes, activity_type, note")
      .single();
    return error || !data ? { ok: false, reason: "unavailable" } : { ok: true, data: toSession(data as SessionRow) };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function deleteCloudSession(supabase: SupabaseClient, id: string): Promise<MutationResult<null>> {
  try {
    const { data, error } = await supabase.from("study_sessions").delete().eq("id", id).select("id");
    if (error) return { ok: false, reason: "unavailable" };
    return data && data.length > 0 ? { ok: true, data: null } : { ok: false, reason: "not-found" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function saveCloudPlan(supabase: SupabaseClient, userId: string, plan: StudyPlan): Promise<MutationResult<StudyPlan>> {
  try {
    const { data, error } = await supabase
      .from("user_preferences")
      .update({ weekly_goal_minutes: plan.goalMinutes, weekly_plan: plan.sessions satisfies PlannedSession[] })
      .eq("user_id", userId)
      .select("weekly_goal_minutes, weekly_plan");
    if (error || !data || data.length === 0) return { ok: false, reason: "unavailable" };
    return { ok: true, data: toPlan(data[0]!.weekly_goal_minutes as number, data[0]!.weekly_plan) };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
