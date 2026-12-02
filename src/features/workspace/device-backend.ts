import { z } from "zod";
import type { StorageLike } from "@/features/progress/device-store";
import { randomId } from "@/lib/utils/id";
import {
  ACTIVITIES,
  bookmarkInputSchema,
  emptyWorkspace,
  noteInputSchema,
  planSchema,
  projectWorkInputSchema,
  sessionInputSchema,
  type MutationResult,
  type Note,
  type WorkspaceBackend,
  type WorkspaceData,
} from "./types";

/**
 * Demo-mode workspace: everything in one localStorage entry. Each write
 * re-reads storage first, so two open tabs do not overwrite each other's
 * notes (a changed note is reported as a conflict, like in cloud mode).
 */
export const WORKSPACE_KEY = "semtech:workspace:v1";

const storedSchema = z.object({
  notes: z.array(
    z.object({ id: z.string(), title: z.string(), content: z.string(), tags: z.array(z.string()), lessonSlug: z.string().nullable(), createdAt: z.string(), updatedAt: z.string() }),
  ),
  bookmarks: z.array(z.object({ kind: z.enum(["resource", "lesson"]), target: z.string(), createdAt: z.string() })),
  projects: z.record(
    z.string(),
    z.object({
      projectSlug: z.string(),
      completedTasks: z.array(z.string()),
      work: z.string(),
      reflection: z.string(),
      status: z.enum(["draft", "submitted"]),
      submittedAt: z.string().nullable(),
      updatedAt: z.string(),
    }),
  ),
  sessions: z.array(z.object({ id: z.string(), startedAt: z.string(), minutes: z.number(), activity: z.enum(ACTIVITIES), note: z.string() })),
  plan: planSchema.nullable(),
});

export function readDeviceWorkspace(storage: StorageLike | null): WorkspaceData {
  if (!storage) return emptyWorkspace();
  try {
    const raw = storage.getItem(WORKSPACE_KEY);
    if (!raw) return emptyWorkspace();
    const parsed = storedSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyWorkspace();
  } catch {
    return emptyWorkspace();
  }
}

function write(storage: StorageLike | null, data: WorkspaceData): boolean {
  if (!storage) return false;
  try {
    storage.setItem(WORKSPACE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function createDeviceBackend(storage: () => StorageLike | null, now: () => Date = () => new Date()): WorkspaceBackend {
  // Strictly increasing timestamps, so two saves in the same millisecond still differ.
  let last = 0;
  const stamp = () => {
    last = Math.max(now().getTime(), last + 1);
    return new Date(last).toISOString();
  };

  function update<T>(apply: (data: WorkspaceData) => MutationResult<T> & { next?: WorkspaceData }): MutationResult<T> {
    const store = storage();
    const result = apply(readDeviceWorkspace(store));
    if (!result.ok) return result;
    if (result.next && !write(store, result.next)) return { ok: false, reason: "device-error" };
    return { ok: true, data: result.data };
  }

  return {
    async saveNote(input) {
      const parsed = noteInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, reason: "invalid" };
      const { id, expectedUpdatedAt, ...fields } = parsed.data;
      return update<Note>((data) => {
        const time = stamp();
        if (!id) {
          const note: Note = { id: randomId(), ...fields, createdAt: time, updatedAt: time };
          return { ok: true, data: note, next: { ...data, notes: [note, ...data.notes] } };
        }
        const existing = data.notes.find((n) => n.id === id);
        if (!existing) return { ok: false, reason: "not-found" };
        if (expectedUpdatedAt !== null && existing.updatedAt !== expectedUpdatedAt) return { ok: false, reason: "conflict", latest: existing };
        const note: Note = { ...existing, ...fields, updatedAt: time };
        return { ok: true, data: note, next: { ...data, notes: data.notes.map((n) => (n.id === id ? note : n)) } };
      });
    },
    async deleteNote(id) {
      return update<null>((data) =>
        data.notes.some((n) => n.id === id)
          ? { ok: true, data: null, next: { ...data, notes: data.notes.filter((n) => n.id !== id) } }
          : { ok: false, reason: "not-found" },
      );
    },
    async setBookmark(input) {
      const parsed = bookmarkInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, reason: "invalid" };
      const { kind, target, on } = parsed.data;
      return update((data) => {
        const rest = data.bookmarks.filter((b) => !(b.kind === kind && b.target === target));
        if (!on) return { ok: true, data: null, next: { ...data, bookmarks: rest } };
        const bookmark = { kind, target, createdAt: stamp() };
        return { ok: true, data: bookmark, next: { ...data, bookmarks: [bookmark, ...rest] } };
      });
    },
    async saveProjectWork(input) {
      const parsed = projectWorkInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, reason: "invalid" };
      return update((data) => {
        const { expectedUpdatedAt, ...fields } = parsed.data;
        const previous = data.projects[fields.projectSlug];
        if (previous && previous.updatedAt !== expectedUpdatedAt) return { ok: false, reason: "conflict", latest: previous };
        const time = stamp();
        const submittedAt = fields.status === "submitted" ? (previous?.status === "submitted" ? previous.submittedAt : time) : null;
        const work = { ...fields, submittedAt, updatedAt: time };
        return { ok: true, data: work, next: { ...data, projects: { ...data.projects, [work.projectSlug]: work } } };
      });
    },
    async logSession(input) {
      const parsed = sessionInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, reason: "invalid" };
      return update((data) => {
        const session = { id: randomId(), ...parsed.data };
        return { ok: true, data: session, next: { ...data, sessions: [session, ...data.sessions] } };
      });
    },
    async deleteSession(id) {
      return update<null>((data) =>
        data.sessions.some((s) => s.id === id)
          ? { ok: true, data: null, next: { ...data, sessions: data.sessions.filter((s) => s.id !== id) } }
          : { ok: false, reason: "not-found" },
      );
    },
    async savePlan(plan) {
      const parsed = planSchema.safeParse(plan);
      if (!parsed.success) return { ok: false, reason: "invalid" };
      return update((data) => ({ ok: true, data: parsed.data, next: { ...data, plan: parsed.data } }));
    },
  };
}
