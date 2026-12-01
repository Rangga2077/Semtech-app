import type { ProgressMode } from "@/lib/auth/session";
import {
  combineUpdates,
  readDeviceProgress,
  readPendingUpdates,
  writeDeviceProgress,
  writePendingUpdates,
  type PendingUpdates,
  type StorageLike,
} from "./device-store";
import { mergeProgress, reconcileRecords } from "./rules";
import type { ProgressMap, ProgressRecord, ProgressUpdate, ProgressUpdateInput } from "./types";

/**
 * Save state of one lesson's progress, shown to the learner:
 *  saving        request in flight
 *  saved-cloud   Supabase confirmed the write (never shown before that)
 *  saved-device  stored in this browser (demo mode)
 *  pending       cloud write failed; kept on the device and retried
 *  not-seeded    Supabase has no curriculum rows yet; kept and retried
 *  device-error  the browser refused to store it
 */
export type SaveState = "idle" | "saving" | "saved-cloud" | "saved-device" | "pending" | "not-seeded" | "device-error";

export type SaveResult =
  | { ok: true; record: ProgressRecord }
  | { ok: false; reason: "invalid" | "unauthenticated" | "unavailable" | "not_seeded" };

export interface ProgressSnapshot {
  ready: boolean;
  records: ProgressMap;
  saveStates: Record<string, SaveState>;
}

export interface ProgressStoreOptions {
  mode: ProgressMode;
  initialRecords: ProgressMap;
  save: (input: ProgressUpdateInput) => Promise<SaveResult>;
  storage: () => StorageLike | null;
  debounceMs?: number;
}

/**
 * Framework-free progress state: optimistic local updates, debounced cloud
 * saves, persistence of failed saves, and retries. React subscribes through
 * useSyncExternalStore.
 */
export class ProgressStore {
  private snapshot: ProgressSnapshot;
  private readonly serverSnapshot: ProgressSnapshot;
  private readonly listeners = new Set<() => void>();
  private pending: PendingUpdates = {};
  private readonly inFlight = new Set<string>();
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly debounceMs: number;

  constructor(private readonly options: ProgressStoreOptions) {
    this.debounceMs = options.debounceMs ?? 1500;
    this.snapshot = { ready: options.mode !== "device", records: options.initialRecords, saveStates: {} };
    this.serverSnapshot = this.snapshot;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  readonly getSnapshot = (): ProgressSnapshot => this.snapshot;
  readonly getServerSnapshot = (): ProgressSnapshot => this.serverSnapshot;

  get mode(): ProgressMode {
    return this.options.mode;
  }

  private update(patch: Partial<ProgressSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) listener();
  }

  private setRecord(record: ProgressRecord): void {
    this.update({ records: { ...this.snapshot.records, [record.lessonSlug]: record } });
  }

  private setSaveState(slug: string, state: SaveState): void {
    if (this.snapshot.saveStates[slug] === state) return;
    this.update({ saveStates: { ...this.snapshot.saveStates, [slug]: state } });
  }

  private persistPending(): void {
    writePendingUpdates(this.options.storage(), this.pending);
  }

  /** Load device data / resume pending cloud saves. Returns a cleanup function. */
  start(): () => void {
    const storage = this.options.storage();
    if (this.mode === "device") {
      this.update({ ready: true, records: readDeviceProgress(storage) });
      return () => undefined;
    }
    if (this.mode !== "cloud") return () => undefined;

    const stored = readPendingUpdates(storage);
    let records = this.snapshot.records;
    for (const [slug, update] of Object.entries(stored)) {
      this.pending[slug] = combineUpdates(update, this.pending[slug] ?? update);
      records = { ...records, [slug]: mergeProgress(records[slug], slug, update) };
    }
    if (records !== this.snapshot.records) this.update({ records });
    this.flushAll();

    const onOnline = () => this.flushAll();
    const onHidden = () => {
      if (document.visibilityState === "hidden") this.flushScheduled();
    };
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onHidden);
      this.flushScheduled();
    };
  }

  /** Fold fresh server data in (e.g. after a refresh) without losing local progress. */
  hydrate(serverRecords: ProgressMap): void {
    if (this.mode !== "cloud") return;
    let changed = false;
    const records = { ...this.snapshot.records };
    for (const [slug, record] of Object.entries(serverRecords)) {
      const winner = reconcileRecords(records[slug], record);
      if (winner && winner !== records[slug]) {
        records[slug] = winner;
        changed = true;
      }
    }
    if (changed) this.update({ records });
  }

  saveProgress(slug: string, update: ProgressUpdate, options?: { immediate?: boolean }): void {
    if (this.mode === "signed-out") return;
    const before = this.snapshot.records[slug];
    const merged = mergeProgress(before, slug, update);
    const changed =
      !before ||
      before.status !== merged.status ||
      before.completionPercent !== merged.completionPercent ||
      before.lastPosition !== merged.lastPosition;
    if (!changed) return;
    this.setRecord(merged);

    if (this.mode === "device") {
      const stored = writeDeviceProgress(this.options.storage(), this.snapshot.records);
      this.setSaveState(slug, stored ? "saved-device" : "device-error");
      return;
    }

    this.pending[slug] = combineUpdates(this.pending[slug], { lessonSlug: slug, ...update });
    this.persistPending();
    this.setSaveState(slug, "saving");
    const timer = this.timers.get(slug);
    if (timer) clearTimeout(timer);
    if (options?.immediate) {
      this.timers.delete(slug);
      void this.flush(slug);
    } else {
      this.timers.set(
        slug,
        setTimeout(() => {
          this.timers.delete(slug);
          void this.flush(slug);
        }, this.debounceMs),
      );
    }
  }

  retry(slug: string): void {
    void this.flush(slug);
  }

  private flushScheduled(): void {
    for (const [slug, timer] of this.timers) {
      clearTimeout(timer);
      this.timers.delete(slug);
      void this.flush(slug);
    }
  }

  private flushAll(): void {
    for (const slug of Object.keys(this.pending)) void this.flush(slug);
  }

  /** Send the pending update for one lesson. Exposed for tests via retry(). */
  async flush(slug: string): Promise<void> {
    const update = this.pending[slug];
    if (!update || this.inFlight.has(slug)) return;
    this.inFlight.add(slug);
    delete this.pending[slug];
    this.setSaveState(slug, "saving");

    let result: SaveResult;
    try {
      result = await this.options.save(update);
    } catch {
      result = { ok: false, reason: "unavailable" };
    }
    this.inFlight.delete(slug);

    if (result.ok) {
      const winner = reconcileRecords(this.snapshot.records[slug], result.record);
      if (winner) this.setRecord(winner);
      this.persistPending();
      if (this.pending[slug]) void this.flush(slug); // a newer update arrived meanwhile
      else this.setSaveState(slug, "saved-cloud");
      return;
    }

    if (result.reason === "invalid") {
      this.persistPending();
      this.setSaveState(slug, "idle");
      return;
    }
    // Keep it: put the update back (merged with anything newer), persist, retry later.
    this.pending[slug] = combineUpdates(update, this.pending[slug] ?? update);
    this.persistPending();
    this.setSaveState(slug, result.reason === "not_seeded" ? "not-seeded" : "pending");
  }
}
