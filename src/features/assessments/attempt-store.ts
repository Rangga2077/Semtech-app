import { z } from "zod";
import type { StorageLike } from "@/features/progress/device-store";
import type { ProgressMode } from "@/lib/auth/session";
import { quizAttemptSchema, type QuizAttempt } from "./types";

export const ATTEMPTS_KEY = "semtech:quiz-attempts:v1";
const MAX_DEVICE_ATTEMPTS = 500;
const attemptsSchema = z.array(quizAttemptSchema);

export interface AttemptSnapshot {
  ready: boolean;
  attempts: QuizAttempt[];
}

/**
 * Quiz attempt history for the current mode. Cloud attempts are recorded by
 * the database and only mirrored here; device attempts (demo mode) are
 * stored in browser storage.
 */
export class AttemptStore {
  private snapshot: AttemptSnapshot;
  private readonly serverSnapshot: AttemptSnapshot;
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly mode: ProgressMode,
    initialAttempts: QuizAttempt[],
    private readonly storage: () => StorageLike | null,
  ) {
    this.snapshot = { ready: mode !== "device", attempts: initialAttempts };
    this.serverSnapshot = this.snapshot;
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  readonly getSnapshot = () => this.snapshot;
  readonly getServerSnapshot = () => this.serverSnapshot;

  private update(next: AttemptSnapshot) {
    this.snapshot = next;
    for (const listener of this.listeners) listener();
  }

  start(): void {
    if (this.mode !== "device") return;
    let attempts: QuizAttempt[] = [];
    try {
      const raw = this.storage()?.getItem(ATTEMPTS_KEY);
      const parsed = raw ? attemptsSchema.safeParse(JSON.parse(raw)) : null;
      if (parsed?.success) attempts = parsed.data;
    } catch {
      // Unreadable storage: start empty.
    }
    this.update({ ready: true, attempts });
  }

  /** Merge server attempts (cloud mode) without duplicating ids. */
  hydrate(serverAttempts: QuizAttempt[]): void {
    if (this.mode !== "cloud") return;
    const ids = new Set(this.snapshot.attempts.map((a) => a.id));
    const added = serverAttempts.filter((a) => !ids.has(a.id));
    if (added.length) this.update({ ...this.snapshot, attempts: [...this.snapshot.attempts, ...added] });
  }

  /**
   * Add an attempt. Cloud: already recorded by the database. Device: persisted
   * to browser storage; returns false if the browser refused.
   */
  record(attempt: QuizAttempt): boolean {
    if (this.mode === "signed-out") return false;
    const attempts = [attempt, ...this.snapshot.attempts.filter((a) => a.id !== attempt.id)];
    this.update({ ...this.snapshot, attempts });
    if (this.mode !== "device") return true;
    try {
      const storage = this.storage();
      if (!storage) return false;
      storage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts.slice(0, MAX_DEVICE_ATTEMPTS)));
      return true;
    } catch {
      return false;
    }
  }
}
