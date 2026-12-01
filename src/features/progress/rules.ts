import type { LessonRef } from "@/features/curriculum/catalog";
import { READING_PROGRESS_CAP, type ProgressMap, type ProgressRecord, type ProgressUpdate } from "./types";

/**
 * Apply an update to a progress record. Progress is monotonic, so merging
 * is conflict-free across devices: percentages only rise, a completed
 * lesson stays completed, and the most recent reading position wins.
 */
export function mergeProgress(
  existing: ProgressRecord | undefined,
  lessonSlug: string,
  update: ProgressUpdate,
  now: Date = new Date(),
): ProgressRecord {
  const base: ProgressRecord = existing ?? {
    lessonSlug,
    status: "not_started",
    completionPercent: 0,
    lastPosition: null,
    completedAt: null,
    updatedAt: now.toISOString(),
  };

  if (base.status === "completed" || update.markComplete) {
    return {
      ...base,
      status: "completed",
      completionPercent: 100,
      completedAt: base.completedAt ?? now.toISOString(),
      lastPosition: update.lastPosition !== undefined ? update.lastPosition : base.lastPosition,
      updatedAt: now.toISOString(),
    };
  }

  const requested = Math.round(update.completionPercent ?? base.completionPercent);
  const percent = Math.min(READING_PROGRESS_CAP, Math.max(base.completionPercent, requested, 0));
  return {
    ...base,
    status: "in_progress",
    completionPercent: percent,
    lastPosition: update.lastPosition !== undefined ? update.lastPosition : base.lastPosition,
    updatedAt: now.toISOString(),
  };
}

/** Combine two copies of the same record (e.g. server and device): the further one wins. */
export function reconcileRecords(a: ProgressRecord | undefined, b: ProgressRecord | undefined): ProgressRecord | undefined {
  if (!a) return b;
  if (!b) return a;
  if (a.status === "completed" && b.status !== "completed") return a;
  if (b.status === "completed" && a.status !== "completed") return b;
  if (a.completionPercent !== b.completionPercent) return a.completionPercent > b.completionPercent ? a : b;
  return a.updatedAt >= b.updatedAt ? a : b;
}

export interface ProgressSummary {
  totalLessons: number;
  completedLessons: number;
  startedLessons: number;
  /** Mean completion across all authored lessons, 0–100. */
  overallPercent: number;
  totalModules: number;
  completedModules: number;
  /** Most recently touched lesson that is not finished. */
  current: { ref: LessonRef; record: ProgressRecord } | null;
  /** First lesson in study order that is not completed. */
  next: LessonRef | null;
}

export function summarizeProgress(
  records: ProgressMap,
  lessons: readonly LessonRef[],
  modules: Record<string, string[]>,
): ProgressSummary {
  const known = lessons.filter((ref) => records[ref.slug]);
  const completed = lessons.filter((ref) => records[ref.slug]?.status === "completed");
  const percentSum = lessons.reduce((sum, ref) => sum + (records[ref.slug]?.completionPercent ?? 0), 0);

  const inProgress = known
    .filter((ref) => records[ref.slug]?.status === "in_progress")
    .sort((a, b) => (records[b.slug]!.updatedAt > records[a.slug]!.updatedAt ? 1 : -1));
  const currentRef = inProgress[0];

  const moduleEntries = Object.values(modules).filter((slugs) => slugs.length > 0);
  return {
    totalLessons: lessons.length,
    completedLessons: completed.length,
    startedLessons: known.length,
    overallPercent: lessons.length ? Math.round(percentSum / lessons.length) : 0,
    totalModules: moduleEntries.length,
    completedModules: moduleEntries.filter((slugs) => slugs.every((slug) => records[slug]?.status === "completed")).length,
    current: currentRef ? { ref: currentRef, record: records[currentRef.slug]! } : null,
    next: lessons.find((ref) => records[ref.slug]?.status !== "completed") ?? null,
  };
}

/** Furthest-section reading progress, capped below 100. */
export function readingPercent(sectionIndex: number, totalSections: number): number {
  if (totalSections <= 0) return 0;
  const fraction = Math.min(1, Math.max(0, (sectionIndex + 1) / totalSections));
  return Math.min(READING_PROGRESS_CAP, Math.round(fraction * 100));
}
