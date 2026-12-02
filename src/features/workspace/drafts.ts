import { z } from "zod";
import type { StorageLike } from "@/features/progress/device-store";
import { parseTags, type NoteInput, type ProjectStatus, type ProjectWorkInput } from "./types";

/**
 * Drafts: unsaved note and project edits kept in this browser, so typing
 * survives a closed tab, a crash or a lost connection.
 *
 * A draft is written while the learner types and removed once the backend
 * confirms a save of exactly that content. `pending` means the learner
 * pressed Save but the cloud did not confirm it (offline, server down):
 * the store retries those. `conflict` means the cloud copy changed since
 * the draft's `base`; the learner chooses which version to keep.
 *
 * Drafts are stored per scope (data mode + user id), so one person's
 * drafts are never shown to another account on the same browser.
 */
export const DRAFTS_KEY = "semtech:drafts:v1";

export interface NoteDraftFields {
  title: string;
  content: string;
  tagsText: string;
  lessonSlug: string | null;
}

export interface ProjectDraftFields {
  completedTasks: string[];
  work: string;
  reflection: string;
  status: ProjectStatus;
}

interface DraftMeta {
  key: string;
  /** updatedAt of the saved version the edits started from; null for something never saved. */
  base: string | null;
  /** When this browser last wrote the draft (ISO). */
  savedAt: string;
  pending: boolean;
  conflict: boolean;
}

export type NoteDraft = DraftMeta & { kind: "note"; noteId: string | null; fields: NoteDraftFields };
export type ProjectDraft = DraftMeta & { kind: "project"; projectSlug: string; fields: ProjectDraftFields };
export type Draft = NoteDraft | ProjectDraft;
export type DraftMap = Record<string, Draft>;

export const NEW_NOTE_DRAFT = "note:new";
export const noteDraftKey = (noteId: string | null) => (noteId ? `note:${noteId}` : NEW_NOTE_DRAFT);
export const projectDraftKey = (slug: string) => `project:${slug}`;

const meta = {
  key: z.string().max(200),
  base: z.string().nullable(),
  savedAt: z.string(),
  pending: z.boolean(),
  conflict: z.boolean(),
};
const draftSchema = z.discriminatedUnion("kind", [
  z.object({
    ...meta,
    kind: z.literal("note"),
    noteId: z.string().nullable(),
    fields: z.object({ title: z.string(), content: z.string(), tagsText: z.string(), lessonSlug: z.string().nullable() }),
  }),
  z.object({
    ...meta,
    kind: z.literal("project"),
    projectSlug: z.string(),
    fields: z.object({ completedTasks: z.array(z.string()), work: z.string(), reflection: z.string(), status: z.enum(["draft", "submitted"]) }),
  }),
]);
const storedSchema = z.record(z.string(), z.record(z.string(), z.unknown()));

function readAll(storage: StorageLike | null): Record<string, Record<string, unknown>> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(DRAFTS_KEY);
    if (!raw) return {};
    const parsed = storedSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

/** This scope's drafts. Entries that fail validation are skipped, never thrown. */
export function readDrafts(storage: StorageLike | null, scope: string): DraftMap {
  const drafts: DraftMap = {};
  for (const [key, value] of Object.entries(readAll(storage)[scope] ?? {})) {
    const parsed = draftSchema.safeParse(value);
    if (parsed.success && parsed.data.key === key) drafts[key] = parsed.data;
  }
  return drafts;
}

/** Replace this scope's drafts, leaving other scopes alone. False if the browser refused. */
export function writeDrafts(storage: StorageLike | null, scope: string, drafts: DraftMap): boolean {
  if (!storage) return false;
  try {
    const all = readAll(storage);
    if (Object.keys(drafts).length) all[scope] = drafts;
    else delete all[scope];
    if (Object.keys(all).length) storage.setItem(DRAFTS_KEY, JSON.stringify(all));
    else storage.removeItem(DRAFTS_KEY);
    return true;
  } catch {
    return false;
  }
}

export function sameNoteFields(a: NoteDraftFields, b: NoteDraftFields): boolean {
  return a.title === b.title && a.content === b.content && parseTags(a.tagsText).join(",") === parseTags(b.tagsText).join(",") && a.lessonSlug === b.lessonSlug;
}

export function sameProjectFields(a: ProjectDraftFields, b: ProjectDraftFields): boolean {
  return (
    a.work === b.work &&
    a.reflection === b.reflection &&
    a.status === b.status &&
    [...a.completedTasks].sort().join(",") === [...b.completedTasks].sort().join(",")
  );
}

export function sameFields(a: Draft, b: Draft): boolean {
  if (a.kind === "note" && b.kind === "note") return sameNoteFields(a.fields, b.fields);
  if (a.kind === "project" && b.kind === "project") return sameProjectFields(a.fields, b.fields);
  return false;
}

export function noteInputFromDraft(draft: NoteDraft, expectedUpdatedAt: string | null = draft.base): NoteInput {
  return {
    id: draft.noteId ?? undefined,
    title: draft.fields.title,
    content: draft.fields.content,
    tags: parseTags(draft.fields.tagsText),
    lessonSlug: draft.fields.lessonSlug,
    expectedUpdatedAt: draft.noteId ? expectedUpdatedAt : null,
  };
}

export function projectInputFromDraft(draft: ProjectDraft, expectedUpdatedAt: string | null = draft.base): ProjectWorkInput {
  return { projectSlug: draft.projectSlug, ...draft.fields, expectedUpdatedAt };
}

/** Drafts waiting for the cloud: pressed Save, not confirmed, not blocked by a conflict. */
export function pendingDrafts(drafts: DraftMap): Draft[] {
  return Object.values(drafts).filter((d) => d.pending && !d.conflict);
}

/** Drafts that still need the learner (waiting to sync, or a conflict to resolve). */
export function unsyncedCount(drafts: DraftMap): number {
  return Object.values(drafts).filter((d) => d.pending || d.conflict).length;
}
