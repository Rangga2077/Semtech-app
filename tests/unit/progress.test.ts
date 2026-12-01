import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lessonIndex, moduleLessonMap } from "@/features/curriculum/catalog";
import { PENDING_KEY, combineUpdates, readPendingUpdates, type StorageLike } from "@/features/progress/device-store";
import { ProgressStore, type SaveResult } from "@/features/progress/progress-store";
import { mergeProgress, readingPercent, reconcileRecords, summarizeProgress } from "@/features/progress/rules";
import type { ProgressRecord, ProgressUpdateInput } from "@/features/progress/types";

const NOW = new Date("2026-11-29T12:00:00Z");

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe("mergeProgress", () => {
  it("starts a lesson as in progress", () => {
    const record = mergeProgress(undefined, "a", { completionPercent: 20, lastPosition: "objectives" }, NOW);
    expect(record).toMatchObject({ status: "in_progress", completionPercent: 20, lastPosition: "objectives", completedAt: null });
  });

  it("never lowers the percentage", () => {
    const first = mergeProgress(undefined, "a", { completionPercent: 60 }, NOW);
    expect(mergeProgress(first, "a", { completionPercent: 10 }, NOW).completionPercent).toBe(60);
  });

  it("caps reading progress below 100 until marked complete", () => {
    expect(mergeProgress(undefined, "a", { completionPercent: 100 }, NOW).completionPercent).toBe(95);
    const done = mergeProgress(undefined, "a", { markComplete: true }, NOW);
    expect(done).toMatchObject({ status: "completed", completionPercent: 100, completedAt: NOW.toISOString() });
  });

  it("keeps a completed lesson completed and its original completion time", () => {
    const done = mergeProgress(undefined, "a", { markComplete: true }, NOW);
    const later = mergeProgress(done, "a", { completionPercent: 10, lastPosition: "check" }, new Date("2026-12-01T00:00:00Z"));
    expect(later.status).toBe("completed");
    expect(later.completedAt).toBe(NOW.toISOString());
    expect(later.lastPosition).toBe("check");
  });
});

describe("reconcileRecords", () => {
  const base: ProgressRecord = { lessonSlug: "a", status: "in_progress", completionPercent: 40, lastPosition: null, completedAt: null, updatedAt: "2026-11-29T10:00:00Z" };

  it("prefers completed, then higher percent, then newer", () => {
    const completed = { ...base, status: "completed" as const, completionPercent: 100, completedAt: base.updatedAt };
    expect(reconcileRecords(base, completed)).toBe(completed);
    const further = { ...base, completionPercent: 70 };
    expect(reconcileRecords(further, base)).toBe(further);
    const newer = { ...base, updatedAt: "2026-11-29T11:00:00Z" };
    expect(reconcileRecords(base, newer)).toBe(newer);
  });
});

describe("summarizeProgress", () => {
  it("reports nothing for a new learner and recommends the first lesson", () => {
    const summary = summarizeProgress({}, lessonIndex, moduleLessonMap());
    expect(summary).toMatchObject({ completedLessons: 0, startedLessons: 0, overallPercent: 0, completedModules: 0, current: null });
    expect(summary.next?.slug).toBe(lessonIndex[0]?.slug);
  });

  it("counts completed lessons and modules, and finds the current lesson", () => {
    const [first, second] = lessonIndex;
    const records = {
      [first!.slug]: mergeProgress(undefined, first!.slug, { markComplete: true }, NOW),
      [second!.slug]: mergeProgress(undefined, second!.slug, { completionPercent: 50 }, NOW),
    };
    const summary = summarizeProgress(records, lessonIndex, moduleLessonMap());
    expect(summary.completedLessons).toBe(1);
    expect(summary.startedLessons).toBe(2);
    expect(summary.current?.ref.slug).toBe(second!.slug);
    expect(summary.next?.slug).toBe(second!.slug);
    expect(summary.overallPercent).toBe(Math.round(150 / lessonIndex.length));
  });
});

describe("readingPercent", () => {
  it("maps the furthest section to a capped percentage", () => {
    expect(readingPercent(0, 12)).toBe(8);
    expect(readingPercent(11, 12)).toBe(95);
    expect(readingPercent(5, 0)).toBe(0);
  });
});

describe("combineUpdates", () => {
  it("keeps the furthest percent, the newest position and any completion", () => {
    const a: ProgressUpdateInput = { lessonSlug: "a", completionPercent: 50, lastPosition: "examples", markComplete: true };
    const b: ProgressUpdateInput = { lessonSlug: "a", completionPercent: 30, lastPosition: "check" };
    expect(combineUpdates(a, b)).toEqual({ lessonSlug: "a", completionPercent: 50, lastPosition: "check", markComplete: true });
  });
});

describe("ProgressStore", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const slug = lessonIndex[0]!.slug;
  const ok = (input: ProgressUpdateInput): SaveResult => ({
    ok: true,
    record: mergeProgress(undefined, input.lessonSlug, input, NOW),
  });

  it("device mode stores progress in the browser", () => {
    const storage = memoryStorage();
    const store = new ProgressStore({ mode: "device", initialRecords: {}, save: vi.fn(), storage: () => storage });
    store.start();
    store.saveProgress(slug, { completionPercent: 30 });
    expect(store.getSnapshot().saveStates[slug]).toBe("saved-device");
    expect(storage.data.get("semtech:progress:v1")).toContain(slug);
  });

  it("device mode reports when the browser refuses to store", () => {
    const refusing: StorageLike = { getItem: () => null, setItem: () => { throw new Error("quota"); }, removeItem: () => undefined };
    const store = new ProgressStore({ mode: "device", initialRecords: {}, save: vi.fn(), storage: () => refusing });
    store.start();
    store.saveProgress(slug, { completionPercent: 30 });
    expect(store.getSnapshot().saveStates[slug]).toBe("device-error");
  });

  it("cloud mode debounces, then shows saved-cloud only after the server confirms", async () => {
    const storage = memoryStorage();
    let resolve!: (value: SaveResult) => void;
    const save = vi.fn((input: ProgressUpdateInput) => new Promise<SaveResult>((r) => (resolve = () => r(ok(input)))));
    const store = new ProgressStore({ mode: "cloud", initialRecords: {}, save, storage: () => storage, debounceMs: 1000 });

    store.saveProgress(slug, { completionPercent: 20 });
    store.saveProgress(slug, { completionPercent: 40, lastPosition: "explanation" });
    expect(store.getSnapshot().saveStates[slug]).toBe("saving");
    expect(save).not.toHaveBeenCalled();
    expect(storage.data.has(PENDING_KEY)).toBe(true); // survives a reload before sending

    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0]![0]).toMatchObject({ completionPercent: 40, lastPosition: "explanation" });
    expect(store.getSnapshot().saveStates[slug]).toBe("saving");

    resolve(ok(save.mock.calls[0]![0]));
    await vi.runAllTimersAsync();
    expect(store.getSnapshot().saveStates[slug]).toBe("saved-cloud");
    expect(storage.data.has(PENDING_KEY)).toBe(false);
  });

  it("keeps failed cloud saves and retries them, never dropping them", async () => {
    const storage = memoryStorage();
    const save = vi
      .fn<(input: ProgressUpdateInput) => Promise<SaveResult>>()
      .mockResolvedValueOnce({ ok: false, reason: "unavailable" })
      .mockImplementation(async (input) => ok(input));
    const store = new ProgressStore({ mode: "cloud", initialRecords: {}, save, storage: () => storage });

    store.saveProgress(slug, { markComplete: true }, { immediate: true });
    await vi.runAllTimersAsync();
    expect(store.getSnapshot().saveStates[slug]).toBe("pending");
    expect(readPendingUpdates(storage)[slug]).toMatchObject({ markComplete: true });
    expect(store.getSnapshot().records[slug]?.status).toBe("completed"); // still shown locally

    store.retry(slug);
    await vi.runAllTimersAsync();
    expect(save).toHaveBeenCalledTimes(2);
    expect(store.getSnapshot().saveStates[slug]).toBe("saved-cloud");
    expect(readPendingUpdates(storage)[slug]).toBeUndefined();
  });

  it("resumes updates left over from a previous visit", async () => {
    const storage = memoryStorage();
    storage.setItem(PENDING_KEY, JSON.stringify({ [slug]: { lessonSlug: slug, completionPercent: 70 } }));
    const save = vi.fn(async (input: ProgressUpdateInput) => ok(input));
    vi.stubGlobal("window", { addEventListener: vi.fn(), removeEventListener: vi.fn() });
    vi.stubGlobal("document", { addEventListener: vi.fn(), removeEventListener: vi.fn(), visibilityState: "visible" });
    const store = new ProgressStore({ mode: "cloud", initialRecords: {}, save, storage: () => storage });
    store.start();
    expect(store.getSnapshot().records[slug]?.completionPercent).toBe(70);
    await vi.runAllTimersAsync();
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ lessonSlug: slug, completionPercent: 70 }));
    vi.unstubAllGlobals();
  });

  it("signed-out mode records nothing", () => {
    const save = vi.fn();
    const store = new ProgressStore({ mode: "signed-out", initialRecords: {}, save, storage: () => null });
    store.saveProgress(slug, { completionPercent: 50 });
    expect(store.getSnapshot().records[slug]).toBeUndefined();
    expect(save).not.toHaveBeenCalled();
  });
});
