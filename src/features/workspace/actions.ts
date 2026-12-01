"use server";

import { z } from "zod";
import { getProject } from "@/data/projects/projects";
import { getLessonContext } from "@/features/curriculum/catalog";
import { getResource } from "@/features/resources/library";
import { getCurrentUser } from "@/lib/auth/session";
import { getServerSupabase } from "@/lib/supabase/server";
import { deleteCloudNote, deleteCloudSession, logCloudSession, saveCloudNote, saveCloudPlan, saveCloudProjectWork, setCloudBookmark } from "./cloud";
import {
  bookmarkInputSchema,
  noteInputSchema,
  planSchema,
  projectWorkInputSchema,
  sessionInputSchema,
  type Bookmark,
  type BookmarkKind,
  type MutationResult,
  type Note,
  type NoteInput,
  type ProjectWork,
  type ProjectWorkInput,
  type SessionInput,
  type StudyPlan,
  type StudySession,
} from "./types";

/**
 * Cloud workspace writes. Each action identifies the user from the session
 * cookie, validates input on the server and writes through the user's own
 * Supabase client, so RLS applies. The client never supplies a user id.
 */

async function session() {
  const user = await getCurrentUser();
  const supabase = user ? await getServerSupabase() : null;
  return user && supabase ? { user, supabase } : null;
}

const id = z.uuid();

export async function saveNoteAction(input: NoteInput): Promise<MutationResult<Note>> {
  const parsed = noteInputSchema.safeParse(input);
  if (!parsed.success || (parsed.data.lessonSlug && !getLessonContext(parsed.data.lessonSlug))) return { ok: false, reason: "invalid" };
  const s = await session();
  if (!s) return { ok: false, reason: "unauthenticated" };
  return saveCloudNote(s.supabase, parsed.data);
}

export async function deleteNoteAction(noteId: string): Promise<MutationResult<null>> {
  if (!id.safeParse(noteId).success) return { ok: false, reason: "invalid" };
  const s = await session();
  if (!s) return { ok: false, reason: "unauthenticated" };
  return deleteCloudNote(s.supabase, noteId);
}

export async function setBookmarkAction(input: { kind: BookmarkKind; target: string; on: boolean }): Promise<MutationResult<Bookmark | null>> {
  const parsed = bookmarkInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const known = parsed.data.kind === "resource" ? getResource(parsed.data.target) : getLessonContext(parsed.data.target);
  if (!known) return { ok: false, reason: "invalid" };
  const s = await session();
  if (!s) return { ok: false, reason: "unauthenticated" };
  return setCloudBookmark(s.supabase, parsed.data);
}

export async function saveProjectWorkAction(input: ProjectWorkInput): Promise<MutationResult<ProjectWork>> {
  const parsed = projectWorkInputSchema.safeParse(input);
  const project = parsed.success ? getProject(parsed.data.projectSlug) : undefined;
  if (!parsed.success || !project) return { ok: false, reason: "invalid" };
  // Only task ids that exist in the brief are stored.
  const taskIds = new Set(project.tasks.map((t) => t.id));
  const clean = { ...parsed.data, completedTasks: parsed.data.completedTasks.filter((t) => taskIds.has(t)) };
  const s = await session();
  if (!s) return { ok: false, reason: "unauthenticated" };
  return saveCloudProjectWork(s.supabase, clean);
}

export async function logSessionAction(input: SessionInput): Promise<MutationResult<StudySession>> {
  const parsed = sessionInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const s = await session();
  if (!s) return { ok: false, reason: "unauthenticated" };
  return logCloudSession(s.supabase, parsed.data);
}

export async function deleteSessionAction(sessionId: string): Promise<MutationResult<null>> {
  if (!id.safeParse(sessionId).success) return { ok: false, reason: "invalid" };
  const s = await session();
  if (!s) return { ok: false, reason: "unauthenticated" };
  return deleteCloudSession(s.supabase, sessionId);
}

export async function savePlanAction(plan: StudyPlan): Promise<MutationResult<StudyPlan>> {
  const parsed = planSchema.safeParse(plan);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const s = await session();
  if (!s) return { ok: false, reason: "unauthenticated" };
  return saveCloudPlan(s.supabase, s.user.id, parsed.data as StudyPlan);
}
