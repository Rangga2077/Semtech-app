// @vitest-environment node
import { describe, expect, it } from "vitest";
import { curatedResources } from "@/data/resources/catalog";
import { projects } from "@/data/projects/projects";
import { defaultWeeklyPlan } from "@/data/schedule/default-plan";
import { getSimulation } from "@/data/simulations/catalog";
import { getLessonContext, lessonIndex } from "@/features/curriculum/catalog";
import type { StorageLike } from "@/features/progress/device-store";
import { NO_FILTERS, filterResources, getResource, library, recommendResources } from "@/features/resources/library";
import { solveCircuit } from "@/features/simulations/circuit/model";
import { DEFAULT_PROCESS, simulateProcess } from "@/features/simulations/process/model";
import { DEFAULT_PARAMS, classify, equilibriumPressure, rateOfRise } from "@/features/simulations/vacuum/model";
import { createDeviceBackend, readDeviceWorkspace } from "@/features/workspace/device-backend";
import { fileNameFor, noteToMarkdown, notesToMarkdown, projectToMarkdown } from "@/features/workspace/markdown-export";
import { addDays, defaultPlan, localDate, noonOn, summarizeWeek, upcomingSessions, weekStart, weekdayOfDate, weeklyHistory } from "@/features/workspace/schedule";
import { WorkspaceStore } from "@/features/workspace/store";
import { noteInputSchema, parseTags, planSchema, type StudySession } from "@/features/workspace/types";

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

const TZ = "Asia/Taipei";
const session = (id: string, startedAt: string, minutes: number, activity: StudySession["activity"]): StudySession => ({ id, startedAt, minutes, activity, note: "" });

describe("schedule rules", () => {
  it("works with Monday-first weeks in the learner's time zone", () => {
    expect(weekdayOfDate("2026-12-01")).toBe("tue");
    expect(weekStart("2026-12-01")).toBe("2026-11-30");
    expect(weekStart("2026-12-06")).toBe("2026-11-30"); // Sunday belongs to the week that started Monday
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    // 23:30 UTC on Monday is already Tuesday in Taipei (UTC+8).
    expect(localDate(new Date("2026-11-30T23:30:00Z"), TZ)).toBe("2026-12-01");
  });

  it("summarises a week from logged sessions only, matching planned sessions by focus", () => {
    const plan = defaultPlan();
    expect(plan.goalMinutes).toBe(450);
    const sessions = [
      session("a", "2026-11-30T04:00:00Z", 45, "theory"), // Mon, matches the planned theory
      session("b", "2026-12-01T04:00:00Z", 30, "review"), // Tue, not the planned focus
      session("c", "2026-12-07T04:00:00Z", 60, "theory"), // next week
    ];
    const week = summarizeWeek(plan, sessions, "2026-11-30", TZ);
    expect(week.loggedMinutes).toBe(75);
    expect(week.percent).toBe(17);
    expect(week.days[0]!.plannedDone).toEqual([true]);
    expect(week.days[1]!.plannedDone).toEqual([false]);
    expect(week.days[1]!.loggedMinutes).toBe(30);
    // Upcoming from Tuesday on: Tuesday's planned session is still open; Monday is not listed (no "missed").
    expect(upcomingSessions(week, "2026-12-01").map((u) => u.day)).toEqual(["tue", "wed", "thu", "fri", "sat", "sun"]);
  });

  it("caps the percentage at 100 and handles a zero goal", () => {
    const plan = { goalMinutes: 30, sessions: [] };
    expect(summarizeWeek(plan, [session("a", "2026-11-30T04:00:00Z", 90, "other")], "2026-11-30", TZ).percent).toBe(100);
    expect(summarizeWeek({ goalMinutes: 0, sessions: [] }, [], "2026-11-30", TZ).percent).toBe(0);
  });

  it("builds weekly history oldest first", () => {
    const history = weeklyHistory([session("a", "2026-11-24T04:00:00Z", 40, "theory"), session("b", "2026-12-01T04:00:00Z", 20, "theory")], "2026-12-02", TZ, 3);
    expect(history).toEqual([
      { start: "2026-11-16", minutes: 0 },
      { start: "2026-11-23", minutes: 40 },
      { start: "2026-11-30", minutes: 20 },
    ]);
  });

  it("logs sessions for another day at a time that stays on that date", () => {
    const now = new Date("2026-12-02T03:00:00Z");
    expect(noonOn("2026-12-02", now, TZ)).toBe(now.toISOString());
    expect(localDate(new Date(noonOn("2026-11-30", now, TZ)), TZ)).toBe("2026-11-30");
    expect(localDate(new Date(noonOn("2026-11-30", now, "Asia/Jakarta")), "Asia/Jakarta")).toBe("2026-11-30");
  });

  it("validates plans", () => {
    expect(planSchema.safeParse({ goalMinutes: 450, sessions: defaultWeeklyPlan }).success).toBe(true);
    expect(planSchema.safeParse({ goalMinutes: -1, sessions: [] }).success).toBe(false);
    expect(planSchema.safeParse({ goalMinutes: 60, sessions: [{ day: "funday", minutes: 30, focus: "theory" }] }).success).toBe(false);
  });
});

describe("notes validation", () => {
  it("normalises tags and requires a title", () => {
    expect(parseTags(" Vacuum, pumps,, vacuum ")).toEqual(["vacuum", "pumps"]);
    const parsed = noteInputSchema.parse({ title: " Ohm ", content: "", tags: ["A", "a"], lessonSlug: null, expectedUpdatedAt: null });
    expect(parsed.title).toBe("Ohm");
    expect(parsed.tags).toEqual(["a"]);
    expect(noteInputSchema.safeParse({ title: "  ", content: "", tags: [], lessonSlug: null, expectedUpdatedAt: null }).success).toBe(false);
    expect(noteInputSchema.safeParse({ title: "x", content: "", tags: [], lessonSlug: "../x", expectedUpdatedAt: null }).success).toBe(false);
  });
});

describe("device backend", () => {
  it("creates, updates and detects conflicting note edits", async () => {
    const storage = memoryStorage();
    let t = Date.parse("2026-12-01T00:00:00Z");
    const backend = createDeviceBackend(() => storage, () => new Date((t += 1000)));
    const created = await backend.saveNote({ title: "Vacuum", content: "# Pumps", tags: ["vacuum"], lessonSlug: null, expectedUpdatedAt: null });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const tabA = await backend.saveNote({ id: created.data.id, title: "Vacuum 2", content: "A", tags: [], lessonSlug: null, expectedUpdatedAt: created.data.updatedAt });
    expect(tabA.ok).toBe(true);
    // A second tab still holding the original version must not silently overwrite tab A.
    const tabB = await backend.saveNote({ id: created.data.id, title: "Vacuum B", content: "B", tags: [], lessonSlug: null, expectedUpdatedAt: created.data.updatedAt });
    expect(tabB).toMatchObject({ ok: false, reason: "conflict", latest: { title: "Vacuum 2" } });
    // Choosing "keep mine" saves against the latest version.
    if (!tabB.ok && tabB.latest) {
      const keep = await backend.saveNote({ id: created.data.id, title: "Vacuum B", content: "B", tags: [], lessonSlug: null, expectedUpdatedAt: tabB.latest.updatedAt });
      expect(keep.ok).toBe(true);
    }
    expect(readDeviceWorkspace(storage).notes.map((n) => n.title)).toEqual(["Vacuum B"]);
    expect((await backend.deleteNote(created.data.id)).ok).toBe(true);
    expect((await backend.deleteNote(created.data.id)).ok).toBe(false);
  });

  it("toggles bookmarks, stores project work and keeps the first submission date", async () => {
    const storage = memoryStorage();
    let t = Date.parse("2026-12-01T00:00:00Z");
    const backend = createDeviceBackend(() => storage, () => new Date((t += 60_000)));
    await backend.setBookmark({ kind: "resource", target: "https://example.org/a", on: true });
    await backend.setBookmark({ kind: "resource", target: "https://example.org/a", on: true });
    await backend.setBookmark({ kind: "lesson", target: "voltage-and-current", on: true });
    expect(readDeviceWorkspace(storage).bookmarks).toHaveLength(2);
    await backend.setBookmark({ kind: "resource", target: "https://example.org/a", on: false });
    expect(readDeviceWorkspace(storage).bookmarks.map((b) => b.kind)).toEqual(["lesson"]);

    const input = { projectSlug: "basic-electrical-circuit", completedTasks: ["series-hand"], work: "w", reflection: "", status: "submitted" as const, expectedUpdatedAt: null };
    const first = await backend.saveProjectWork(input);
    if (!first.ok) throw new Error("first save failed");
    const again = await backend.saveProjectWork({ ...input, work: "w2", expectedUpdatedAt: first.data.updatedAt });
    if (!again.ok) throw new Error("second save failed");
    expect(again.data.submittedAt).toBe(first.data.submittedAt);
    // Saving from a stale version is a conflict, with the stored version attached.
    const stale = await backend.saveProjectWork({ ...input, work: "w3", expectedUpdatedAt: first.data.updatedAt });
    expect(stale).toMatchObject({ ok: false, reason: "conflict", latest: { work: "w2" } });
    const reopened = await backend.saveProjectWork({ ...input, status: "draft", expectedUpdatedAt: again.data.updatedAt });
    expect(reopened.ok && reopened.data.submittedAt).toBe(null);
  });

  it("rejects invalid sessions and plans, and reports a browser that refuses storage", async () => {
    const backend = createDeviceBackend(() => memoryStorage());
    expect((await backend.logSession({ startedAt: "yesterday", minutes: 30, activity: "theory", note: "" })).ok).toBe(false);
    expect((await backend.logSession({ startedAt: "2026-12-01T10:00:00.000Z", minutes: 0, activity: "theory", note: "" })).ok).toBe(false);
    expect((await backend.savePlan({ goalMinutes: 99999, sessions: [] })).ok).toBe(false);
    const refusing: StorageLike = { getItem: () => null, setItem: () => { throw new Error("quota"); }, removeItem: () => {} };
    expect(await createDeviceBackend(() => refusing).logSession({ startedAt: "2026-12-01T10:00:00.000Z", minutes: 30, activity: "theory", note: "" })).toEqual({ ok: false, reason: "device-error" });
  });

  it("ignores corrupt stored data instead of crashing", () => {
    const storage = memoryStorage();
    storage.setItem("semtech:workspace:v1", "{not json");
    expect(readDeviceWorkspace(storage).notes).toEqual([]);
  });
});

describe("workspace store", () => {
  it("changes state only after the backend confirms", async () => {
    const pending: ((value: unknown) => void)[] = [];
    const backend = {
      saveNote: () => new Promise((resolve) => pending.push(resolve)),
    } as unknown as ConstructorParameters<typeof WorkspaceStore>[0]["backend"];
    const store = new WorkspaceStore({ mode: "cloud", initial: { notes: [], bookmarks: [], projects: {}, sessions: [], plan: null }, backend, storage: () => null });
    const saving = store.saveNote({ title: "x", content: "", tags: [], lessonSlug: null, expectedUpdatedAt: null });
    expect(store.getSnapshot().data.notes).toHaveLength(0);
    pending[0]!({ ok: false, reason: "unavailable" });
    await saving;
    expect(store.getSnapshot().data.notes).toHaveLength(0);
    const ok = store.saveNote({ title: "x", content: "", tags: [], lessonSlug: null, expectedUpdatedAt: null });
    pending[1]!({ ok: true, data: { id: "1", title: "x", content: "", tags: [], lessonSlug: null, createdAt: "t", updatedAt: "t" } });
    await ok;
    expect(store.getSnapshot().data.notes.map((n) => n.id)).toEqual(["1"]);
  });

  it("refuses every write when signed out", async () => {
    const store = new WorkspaceStore({ mode: "signed-out", initial: { notes: [], bookmarks: [], projects: {}, sessions: [], plan: null }, backend: createDeviceBackend(() => memoryStorage()), storage: () => null });
    expect(await store.logSession({ startedAt: "2026-12-01T10:00:00.000Z", minutes: 30, activity: "theory", note: "" })).toEqual({ ok: false, reason: "unauthenticated" });
  });
});

describe("markdown export", () => {
  const note = { id: "1", title: "Ohm's law", content: "V = IR\n", tags: ["electrical basics"], lessonSlug: "resistance-and-ohms-law", createdAt: "2026-12-01T00:00:00Z", updatedAt: "2026-12-02T00:00:00Z" };

  it("exports notes with metadata", () => {
    const md = noteToMarkdown(note, "Resistance and Ohm's Law");
    expect(md).toContain("# Ohm's law");
    expect(md).toContain("> Lesson: Resistance and Ohm's Law");
    expect(md).toContain("#electrical-basics");
    expect(notesToMarkdown([note, { ...note, id: "2", title: "Second" }], () => null)).toContain("## Second");
    expect(fileNameFor("Ohm's law / notes")).toBe("ohm-s-law-notes.md");
    expect(fileNameFor("???")).toBe("export.md");
  });

  it("exports a project with ticked tasks, work and reflection", () => {
    const project = projects[0]!;
    const md = projectToMarkdown(
      project,
      { projectSlug: project.slug, completedTasks: [project.tasks[0]!.id], work: "My table", reflection: "Learned a lot", status: "draft", submittedAt: null, updatedAt: "" },
      "en",
      { objectives: "Objectives", tasks: "Tasks", work: "Work", reflection: "Reflection", status: "Status", statusValue: "In progress" },
    );
    expect(md).toContain(`# P01 · ${project.title.en}`);
    expect(md).toContain(`- [x] ${project.tasks[0]!.text.en}`);
    expect(md).toContain(`- [ ] ${project.tasks[1]!.text.en}`);
    expect(md).toContain("My table");
    expect(md).toContain("Learned a lot");
  });
});

describe("resource library", () => {
  it("contains only https links, unique, verified on a real date, linked to real lessons", () => {
    const urls = new Set<string>();
    for (const r of library) {
      expect(r.url).toMatch(/^https:\/\//);
      expect(urls.has(r.url)).toBe(false);
      urls.add(r.url);
      if (r.verifiedOn) expect(r.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const slug of r.relatedLessons) expect(getLessonContext(slug), `${r.title} → ${slug}`).not.toBeNull();
    }
    for (const r of curatedResources) {
      expect(r.description.en.length).toBeGreaterThan(20);
      expect(r.description.id.length).toBeGreaterThan(20);
    }
  });

  it("merges every lesson reference into the library", () => {
    for (const ref of lessonIndex) {
      for (const reference of getLessonContext(ref.slug)!.lesson.references) {
        expect(getResource(reference.url)?.relatedLessons).toContain(ref.slug);
      }
    }
  });

  it("filters by text, topic, type and bookmarks", () => {
    const pumps = filterResources(library, { ...NO_FILTERS, query: "pressure gauges" });
    expect(pumps.map((r) => r.publisher)).toContain("Kurt J. Lesker Company");
    const plc = filterResources(library, { ...NO_FILTERS, track: "electrical-control-automation", type: "textbook" });
    expect(plc.length).toBeGreaterThan(0);
    expect(plc.every((r) => r.trackSlug === "electrical-control-automation" && r.type === "textbook")).toBe(true);
    expect(filterResources(library, { ...NO_FILTERS, onlyUrls: new Set() })).toEqual([]);
    // Lesson titles are searchable in both languages.
    expect(filterResources(library, { ...NO_FILTERS, query: "hukum ohm" }).length).toBeGreaterThan(0);
  });

  it("recommends resources for the next lessons, skipping bookmarks", () => {
    const recs = recommendResources(library, { focusLessons: ["resistance-and-ohms-law"], bookmarked: new Set() });
    expect(recs).toHaveLength(3);
    expect(recs.every((r) => r.relatedLessons.includes("resistance-and-ohms-law") || r.trackSlug === "engineering-fundamentals")).toBe(true);
    const without = recommendResources(library, { focusLessons: ["resistance-and-ohms-law"], bookmarked: new Set([recs[0]!.url]) });
    expect(without.map((r) => r.url)).not.toContain(recs[0]!.url);
    expect(recommendResources(library, { focusLessons: [], bookmarked: new Set() }).length).toBeGreaterThan(0);
  });
});

describe("projects", () => {
  it("are complete bilingual briefs that reference real lessons and simulators", () => {
    expect(projects.map((p) => p.code)).toEqual(["P01", "P02", "P03", "P04", "P05", "P06"]);
    for (const p of projects) {
      const ids = p.tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(p.tasks.length).toBeGreaterThanOrEqual(5);
      expect(p.rubric.length).toBeGreaterThanOrEqual(4);
      expect(p.reflection.length).toBeGreaterThanOrEqual(3);
      expect(p.objectives.length).toBeGreaterThanOrEqual(3);
      for (const slug of p.prerequisites.lessons) expect(getLessonContext(slug), slug).not.toBeNull();
      for (const slug of p.prerequisites.simulations) expect(getSimulation(slug), slug).toBeDefined();
      for (const text of [p.summary, ...p.objectives, ...p.instructions, ...p.expectedResults, ...p.reflection, p.submissionTemplate]) {
        expect(text.en.trim()).not.toBe("");
        expect(text.id.trim()).not.toBe("");
      }
    }
  });

  it("P01 expected results match the circuit simulator", () => {
    const series = solveCircuit({ voltage: 12, topology: "series", resistances: [100, 220, 560] });
    expect(series.equivalentResistance).toBe(880);
    expect(series.totalCurrent * 1000).toBeCloseTo(13.64, 2);
    expect(series.resistors.map((r) => r.voltage)).toEqual([expect.closeTo(1.364, 3), expect.closeTo(3, 3), expect.closeTo(7.636, 3)]);
    expect(series.resistors.map((r) => r.power)).toEqual([expect.closeTo(0.0186, 4), expect.closeTo(0.0409, 4), expect.closeTo(0.1041, 4)]);
    expect(series.warnings).toEqual([]);

    const parallel = solveCircuit({ voltage: 12, topology: "parallel", resistances: [100, 220, 560] });
    expect(parallel.resistors.map((r) => r.current * 1000)).toEqual([expect.closeTo(120, 1), expect.closeTo(54.55, 2), expect.closeTo(21.43, 2)]);
    expect(parallel.totalCurrent * 1000).toBeCloseTo(195.97, 1);
    expect(parallel.equivalentResistance).toBeCloseTo(61.23, 2);
    expect(parallel.resistors.every((r) => r.overRating)).toBe(true);

    const safe = solveCircuit({ voltage: 5, topology: "parallel", resistances: [100, 220, 560] });
    expect(safe.resistors[0]!.power).toBeCloseTo(0.25, 6);
    expect(safe.warnings).not.toContain("resistor-over-rating");
  });

  it("P02 expected results match the vacuum simulator", () => {
    const controls = { pumpOn: true, valveOpen: true, leak: 1e-2, efficiency: 1 };
    expect(equilibriumPressure(DEFAULT_PARAMS, { ...controls, leak: 0 })).toBeCloseTo(0.501, 3);
    expect(equilibriumPressure(DEFAULT_PARAMS, controls)).toBeCloseTo(1.501, 3);
    expect(classify(1.5, DEFAULT_PARAMS, controls).faults).toContain("leak-suspected");
    expect(rateOfRise(DEFAULT_PARAMS, controls)).toBeCloseTo(0.2, 3);
  });

  it("P04 expected results match the process simulator", () => {
    const result = simulateProcess(DEFAULT_PROCESS);
    expect(result.filmThickness).toBe(500);
    expect(result.timeToClear).toBe(5);
    expect(result.overEtchPercent).toBeCloseTo(20, 6);
    expect(result.resistRemaining).toBeCloseTo(600, 6);
    expect(result.substrateLoss).toBeCloseTo(10, 6);
    expect(result.outcome).toBe("cleared");
    const failed = simulateProcess({ ...DEFAULT_PROCESS, etchTime: 25 });
    expect(failed.outcome).toBe("resist-failure");
  });
});
