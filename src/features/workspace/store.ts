import type { StorageLike } from "@/features/progress/device-store";
import type { ProgressMode } from "@/lib/auth/session";
import { readDeviceWorkspace, WORKSPACE_KEY } from "./device-backend";
import {
  emptyWorkspace,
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
  type WorkspaceBackend,
  type WorkspaceData,
} from "./types";

export interface WorkspaceSnapshot {
  /** False until device data has been read from this browser. */
  ready: boolean;
  data: WorkspaceData;
}

const signedOutBackend: WorkspaceBackend = {
  saveNote: async () => ({ ok: false, reason: "unauthenticated" }),
  deleteNote: async () => ({ ok: false, reason: "unauthenticated" }),
  setBookmark: async () => ({ ok: false, reason: "unauthenticated" }),
  saveProjectWork: async () => ({ ok: false, reason: "unauthenticated" }),
  logSession: async () => ({ ok: false, reason: "unauthenticated" }),
  deleteSession: async () => ({ ok: false, reason: "unauthenticated" }),
  savePlan: async () => ({ ok: false, reason: "unauthenticated" }),
};

/**
 * Framework-free workspace state. Writes go to the backend first; the
 * snapshot changes only after the backend confirms (Supabase in cloud mode,
 * localStorage in demo mode), so nothing is shown as saved before it is.
 */
export class WorkspaceStore {
  private snapshot: WorkspaceSnapshot;
  private readonly serverSnapshot: WorkspaceSnapshot;
  private readonly listeners = new Set<() => void>();
  private readonly backend: WorkspaceBackend;

  constructor(
    private readonly options: {
      mode: ProgressMode;
      initial: WorkspaceData;
      backend: WorkspaceBackend;
      storage: () => StorageLike | null;
    },
  ) {
    this.backend = options.mode === "signed-out" ? signedOutBackend : options.backend;
    this.snapshot = { ready: options.mode !== "device", data: options.mode === "device" ? emptyWorkspace() : options.initial };
    this.serverSnapshot = this.snapshot;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  readonly getSnapshot = (): WorkspaceSnapshot => this.snapshot;
  readonly getServerSnapshot = (): WorkspaceSnapshot => this.serverSnapshot;

  private set(data: WorkspaceData, ready = true): void {
    this.snapshot = { ready, data };
    for (const listener of this.listeners) listener();
  }

  private reloadDevice(): void {
    this.set(readDeviceWorkspace(this.options.storage()));
  }

  /** Device mode: read this browser's data and follow changes made in other tabs. */
  start(): () => void {
    if (this.options.mode !== "device") return () => {};
    this.reloadDevice();
    const onStorage = (event: StorageEvent) => {
      if (event.key === WORKSPACE_KEY) this.reloadDevice();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }

  private async run<T>(op: Promise<MutationResult<T>>, apply: (data: WorkspaceData, value: T) => WorkspaceData): Promise<MutationResult<T>> {
    const result = await op;
    if (result.ok) {
      if (this.options.mode === "device") this.reloadDevice();
      else this.set(apply(this.snapshot.data, result.data));
    }
    return result;
  }

  saveNote(input: NoteInput): Promise<MutationResult<Note>> {
    return this.run(this.backend.saveNote(input), (data, note) => ({
      ...data,
      notes: [note, ...data.notes.filter((n) => n.id !== note.id)],
    }));
  }

  deleteNote(id: string): Promise<MutationResult<null>> {
    return this.run(this.backend.deleteNote(id), (data) => ({ ...data, notes: data.notes.filter((n) => n.id !== id) }));
  }

  setBookmark(kind: BookmarkKind, target: string, on: boolean): Promise<MutationResult<Bookmark | null>> {
    return this.run(this.backend.setBookmark({ kind, target, on }), (data, bookmark) => ({
      ...data,
      bookmarks: [...(bookmark ? [bookmark] : []), ...data.bookmarks.filter((b) => !(b.kind === kind && b.target === target))],
    }));
  }

  saveProjectWork(input: ProjectWorkInput): Promise<MutationResult<ProjectWork>> {
    return this.run(this.backend.saveProjectWork(input), (data, work) => ({ ...data, projects: { ...data.projects, [work.projectSlug]: work } }));
  }

  logSession(input: SessionInput): Promise<MutationResult<StudySession>> {
    return this.run(this.backend.logSession(input), (data, session) => ({ ...data, sessions: [session, ...data.sessions] }));
  }

  deleteSession(id: string): Promise<MutationResult<null>> {
    return this.run(this.backend.deleteSession(id), (data) => ({ ...data, sessions: data.sessions.filter((s) => s.id !== id) }));
  }

  savePlan(plan: StudyPlan): Promise<MutationResult<StudyPlan>> {
    return this.run(this.backend.savePlan(plan), (data, saved) => ({ ...data, plan: saved }));
  }
}
