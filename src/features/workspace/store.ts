import type { StorageLike } from "@/features/progress/device-store";
import type { ProgressMode } from "@/lib/auth/session";
import { readDeviceWorkspace, WORKSPACE_KEY } from "./device-backend";
import {
  DRAFTS_KEY,
  noteInputFromDraft,
  pendingDrafts,
  projectInputFromDraft,
  readDrafts,
  sameFields,
  writeDrafts,
  type Draft,
  type DraftMap,
  type NoteDraft,
  type ProjectDraft,
} from "./drafts";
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
  /** Unsaved or unsynced note and project edits kept in this browser. */
  drafts: DraftMap;
  /** False until drafts have been read from this browser (editors wait for it). */
  draftsReady: boolean;
  /** True while queued drafts are being sent. */
  syncing: boolean;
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

/** How often queued drafts are retried while the page stays open (on top of the browser's "online" event). */
const RETRY_MS = 60_000;

/**
 * Framework-free workspace state. Writes go to the backend first; the
 * snapshot changes only after the backend confirms (Supabase in cloud mode,
 * localStorage in demo mode), so nothing is shown as saved before it is.
 *
 * Note and project edits also live as drafts in this browser until a save
 * of exactly that content is confirmed. A save that cannot reach the cloud
 * leaves its draft marked pending; pending drafts are retried when the
 * browser comes back online, when the page becomes visible, every minute,
 * and on request. A conflict is never resolved automatically.
 */
export class WorkspaceStore {
  private snapshot: WorkspaceSnapshot;
  private readonly serverSnapshot: WorkspaceSnapshot;
  private readonly listeners = new Set<() => void>();
  private readonly backend: WorkspaceBackend;
  private readonly inFlight = new Set<string>();
  private readonly scope: string;

  constructor(
    private readonly options: {
      mode: ProgressMode;
      initial: WorkspaceData;
      backend: WorkspaceBackend;
      storage: () => StorageLike | null;
      /** Separates drafts per account on a shared browser, e.g. "cloud:<user id>". */
      scope?: string;
    },
  ) {
    this.backend = options.mode === "signed-out" ? signedOutBackend : options.backend;
    this.scope = options.scope ?? options.mode;
    this.snapshot = {
      ready: options.mode !== "device",
      data: options.mode === "device" ? emptyWorkspace() : options.initial,
      drafts: {},
      draftsReady: options.mode === "signed-out",
      syncing: false,
    };
    this.serverSnapshot = this.snapshot;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  readonly getSnapshot = (): WorkspaceSnapshot => this.snapshot;
  readonly getServerSnapshot = (): WorkspaceSnapshot => this.serverSnapshot;

  private patch(patch: Partial<WorkspaceSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) listener();
  }

  private set(data: WorkspaceData): void {
    this.patch({ ready: true, data });
  }

  private reloadDevice(): void {
    this.set(readDeviceWorkspace(this.options.storage()));
  }

  private reloadDrafts(): void {
    this.patch({ drafts: readDrafts(this.options.storage(), this.scope), draftsReady: true });
  }

  /**
   * Read this browser's data (demo mode) and drafts, follow changes made in
   * other tabs, and retry queued drafts. Returns a cleanup function.
   */
  start(): () => void {
    if (this.options.mode === "signed-out") return () => {};
    if (this.options.mode === "device") this.reloadDevice();
    this.reloadDrafts();
    const onStorage = (event: StorageEvent) => {
      if (event.key === WORKSPACE_KEY && this.options.mode === "device") this.reloadDevice();
      if (event.key === DRAFTS_KEY) this.reloadDrafts();
    };
    const sync = () => void this.syncPending();
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("online", sync);
    document.addEventListener("visibilitychange", onVisible);
    const timer = setInterval(sync, RETRY_MS);
    sync();
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("online", sync);
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(timer);
    };
  }

  // --- drafts ------------------------------------------------------------------

  /** Store (or replace) a draft. False if the browser refused to store it. */
  putDraft(draft: Draft): boolean {
    const drafts = { ...readDrafts(this.options.storage(), this.scope), [draft.key]: draft };
    const stored = writeDrafts(this.options.storage(), this.scope, drafts);
    this.patch({ drafts: stored ? drafts : { ...this.snapshot.drafts, [draft.key]: draft } });
    return stored;
  }

  removeDraft(key: string): void {
    const drafts = { ...readDrafts(this.options.storage(), this.scope) };
    delete drafts[key];
    writeDrafts(this.options.storage(), this.scope, drafts);
    const next = { ...this.snapshot.drafts };
    delete next[key];
    this.patch({ drafts: next });
  }

  /** After a confirmed save: drop the draft if it holds exactly what was saved, else rebase it on the new version. */
  private settleDraft(sent: Draft, updatedAt: string): void {
    const current = this.snapshot.drafts[sent.key];
    if (!current || sameFields(current, sent)) this.removeDraft(sent.key);
    else this.putDraft({ ...current, base: updatedAt, conflict: false });
  }

  private markDraft(sent: Draft, patch: Partial<Pick<Draft, "pending" | "conflict">>): void {
    const current = this.snapshot.drafts[sent.key] ?? sent;
    this.putDraft({ ...current, ...patch } as Draft);
  }

  /** Send every pending draft once. Safe to call often: drafts already in flight are skipped. */
  async syncPending(): Promise<void> {
    if (this.options.mode !== "cloud") return;
    const queue = pendingDrafts(this.snapshot.drafts).filter((d) => !this.inFlight.has(d.key));
    if (queue.length === 0) return;
    this.patch({ syncing: true });
    for (const draft of queue) {
      const result = draft.kind === "note" ? await this.sendNoteDraft(draft) : await this.sendProjectDraft(draft);
      if (result === "unavailable") break; // still offline: try the rest later
    }
    this.patch({ syncing: false });
  }

  /** Save a note draft (Save button or retry). The draft must already be stored. */
  saveNoteDraft(draft: NoteDraft, expectedUpdatedAt?: string | null): Promise<MutationResult<Note>> {
    return this.sendDraft(draft, this.backend.saveNote(noteInputFromDraft(draft, expectedUpdatedAt === undefined ? draft.base : expectedUpdatedAt)), (data, note) => ({
      ...data,
      notes: [note, ...data.notes.filter((n) => n.id !== note.id)],
    }));
  }

  saveProjectDraft(draft: ProjectDraft, expectedUpdatedAt?: string | null): Promise<MutationResult<ProjectWork>> {
    return this.sendDraft(
      draft,
      this.backend.saveProjectWork(projectInputFromDraft(draft, expectedUpdatedAt === undefined ? draft.base : expectedUpdatedAt)),
      (data, work) => ({ ...data, projects: { ...data.projects, [work.projectSlug]: work } }),
    );
  }

  private async sendNoteDraft(draft: NoteDraft): Promise<string> {
    const result = await this.saveNoteDraft(draft);
    return result.ok ? "ok" : result.reason;
  }

  private async sendProjectDraft(draft: ProjectDraft): Promise<string> {
    const result = await this.saveProjectDraft(draft);
    return result.ok ? "ok" : result.reason;
  }

  private async sendDraft<T extends Note | ProjectWork>(
    draft: Draft,
    op: Promise<MutationResult<T>>,
    apply: (data: WorkspaceData, value: T) => WorkspaceData,
  ): Promise<MutationResult<T>> {
    this.inFlight.add(draft.key);
    let result: MutationResult<T>;
    try {
      result = await op;
    } catch {
      result = { ok: false, reason: "unavailable" };
    }
    this.inFlight.delete(draft.key);

    if (result.ok) {
      if (this.options.mode === "device") this.reloadDevice();
      else this.set(apply(this.snapshot.data, result.data));
      // A new note gets its id now: move its draft (if the learner kept typing) under the new key.
      if (draft.kind === "note" && !draft.noteId && "id" in result.data) {
        const current = this.snapshot.drafts[draft.key];
        this.removeDraft(draft.key);
        if (current && !sameFields(current, draft)) {
          const id = result.data.id;
          this.putDraft({ ...(current as NoteDraft), key: `note:${id}`, noteId: id, base: result.data.updatedAt, pending: false, conflict: false });
        }
      } else {
        this.settleDraft(draft, result.data.updatedAt);
      }
      return result;
    }

    if (result.reason === "conflict" && result.latest) {
      // The stored version is the truth now: show it, and keep the draft for the learner to decide.
      if (this.options.mode === "device") this.reloadDevice();
      else this.set(apply(this.snapshot.data, result.latest));
      this.markDraft(draft, { conflict: true, pending: false });
    } else if (result.reason === "unavailable" && this.options.mode === "cloud") {
      this.markDraft(draft, { pending: true });
    } else {
      // Invalid, signed out, deleted elsewhere, or the browser refused: keep the draft, stop retrying.
      this.markDraft(draft, { pending: false });
    }
    return result;
  }

  // --- other writes ----------------------------------------------------------------

  private async run<T>(op: Promise<MutationResult<T>>, apply: (data: WorkspaceData, value: T) => WorkspaceData): Promise<MutationResult<T>> {
    let result: MutationResult<T>;
    try {
      result = await op;
    } catch {
      // A server action that cannot reach the laptop rejects instead of returning.
      result = { ok: false, reason: "unavailable" };
    }
    if (result.ok) {
      if (this.options.mode === "device") this.reloadDevice();
      else this.set(apply(this.snapshot.data, result.data));
    }
    return result;
  }

  /** Direct save without a draft (used by tests and simple callers). */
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
