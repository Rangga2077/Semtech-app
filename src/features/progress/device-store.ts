import { z } from "zod";
import { progressRecordSchema, progressUpdateSchema, type ProgressMap, type ProgressUpdateInput } from "./types";

/**
 * Browser storage for progress. In demo mode it is the only copy; in cloud
 * mode it holds updates that failed to reach Supabase, so they are retried
 * rather than silently dropped. Every access is guarded: storage can be
 * missing or refuse writes (private mode, blocked site data).
 */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const DEVICE_KEY = "semtech:progress:v1";
export const PENDING_KEY = "semtech:progress-pending:v1";

const progressMapSchema = z.record(z.string(), progressRecordSchema);
const pendingSchema = z.record(z.string(), progressUpdateSchema);

export type PendingUpdates = Record<string, ProgressUpdateInput>;

/** window.localStorage if the browser allows it, else null. */
export function browserStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function read<T>(storage: StorageLike | null, key: string, schema: z.ZodType<T>, fallback: T): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

function write(storage: StorageLike | null, key: string, value: unknown): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readDeviceProgress(storage: StorageLike | null): ProgressMap {
  return read(storage, DEVICE_KEY, progressMapSchema, {});
}

/** Returns false if the browser refused to store it. */
export function writeDeviceProgress(storage: StorageLike | null, map: ProgressMap): boolean {
  return write(storage, DEVICE_KEY, map);
}

export function readPendingUpdates(storage: StorageLike | null): PendingUpdates {
  return read(storage, PENDING_KEY, pendingSchema, {});
}

export function writePendingUpdates(storage: StorageLike | null, pending: PendingUpdates): boolean {
  if (!storage) return false;
  if (Object.keys(pending).length > 0) return write(storage, PENDING_KEY, pending);
  try {
    storage.removeItem(PENDING_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Fold a newer update into an older pending one for the same lesson. */
export function combineUpdates(older: ProgressUpdateInput | undefined, newer: ProgressUpdateInput): ProgressUpdateInput {
  if (!older) return newer;
  const percent = Math.max(older.completionPercent ?? 0, newer.completionPercent ?? 0);
  return {
    lessonSlug: newer.lessonSlug,
    ...(percent > 0 ? { completionPercent: percent } : {}),
    ...(newer.lastPosition !== undefined ? { lastPosition: newer.lastPosition } : older.lastPosition !== undefined ? { lastPosition: older.lastPosition } : {}),
    ...(older.markComplete || newer.markComplete ? { markComplete: true } : {}),
  };
}
