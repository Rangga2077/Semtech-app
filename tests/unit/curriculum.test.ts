import { describe, expect, it } from "vitest";
import { tracks } from "@/data/curriculum/tracks";
import { allLessons, getLessonContext, getModules, lessonIndex, upcomingTopics } from "@/features/curriculum/catalog";
import { contentId, uuidV5 } from "@/features/curriculum/ids";
import { localizeDeep } from "@/features/curriculum/localize-content";
import { lessonSections } from "@/features/curriculum/types";

const nonEmpty = (text: { en: string; id: string }) => text.en.trim().length > 0 && text.id.trim().length > 0;

describe("uuidV5", () => {
  it("matches the RFC 9562 test vector", () => {
    const DNS = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";
    expect(uuidV5("www.example.com", DNS)).toBe("2ed6657d-e927-568b-95e1-2665a8aea6a2");
  });

  it("gives stable, distinct content ids", () => {
    expect(contentId.lesson("voltage-and-current")).toBe(contentId.lesson("voltage-and-current"));
    expect(contentId.lesson("a")).not.toBe(contentId.module("a"));
  });
});

describe("every authored lesson is complete", () => {
  const lessons = allLessons();

  it.each(tracks.map((track) => [track.code, track.slug] as const))("%s has at least three complete lessons", (_code, slug) => {
    expect(getModules(slug).flatMap((m) => m.lessons).length).toBeGreaterThanOrEqual(3);
  });

  /** Tracks where equations are always relevant; others include them only where they fit. */
  const quantitativeTracks = new Set([
    "engineering-fundamentals",
    "mechanical-engineering",
    "vacuum-technology",
    "semiconductor-manufacturing",
    "electrical-control-automation",
  ]);
  const trackOf = new Map(tracks.flatMap((track) => getModules(track.slug).flatMap((m) => m.lessons.map((l) => [l.slug, track.slug] as const))));

  it.each(lessons.map((lesson) => [lesson.slug, lesson] as const))("%s has every required section", (_slug, lesson) => {
    expect(nonEmpty(lesson.title)).toBe(true);
    expect(lesson.introduction.length).toBeGreaterThan(0);
    expect(lesson.objectives.length).toBeGreaterThanOrEqual(3);
    expect(lesson.explanation.filter((b) => b.type === "paragraph").length).toBeGreaterThanOrEqual(3);
    expect(lesson.explanation.some((b) => b.type === "diagram" || b.type === "flow")).toBe(true);
    expect(lesson.terminology.length).toBeGreaterThanOrEqual(5);
    if (quantitativeTracks.has(trackOf.get(lesson.slug) ?? "")) expect(lesson.equations.length).toBeGreaterThan(0);
    for (const block of lesson.explanation) {
      if (block.type === "vocabulary") {
        for (const entry of block.entries) {
          expect(entry.hanzi.trim()).not.toBe("");
          expect(entry.pinyin.trim()).not.toBe("");
        }
      }
      if (block.type === "flow") expect(block.steps.length).toBeGreaterThanOrEqual(3);
      if (block.type === "code") expect(block.code.trim()).not.toBe("");
    }
    expect(lesson.workedExamples.length).toBeGreaterThanOrEqual(2);
    expect(lesson.applications.length).toBeGreaterThan(0);
    expect(lesson.commonMistakes.length).toBeGreaterThanOrEqual(2);
    expect(lesson.exercises.length).toBeGreaterThanOrEqual(2);
    expect(lesson.knowledgeCheck.length).toBeGreaterThanOrEqual(3);
    expect(lesson.summary.length).toBeGreaterThanOrEqual(3);
    expect(lesson.references.length).toBeGreaterThanOrEqual(2);
  });

  it.each(lessons.map((lesson) => [lesson.slug, lesson] as const))("%s is fully bilingual", (_slug, lesson) => {
    const english = JSON.stringify(localizeDeep(lesson, "en"));
    const indonesian = JSON.stringify(localizeDeep(lesson, "id"));
    expect(english).not.toBe(indonesian);
    // Every LocalizedText leaf must be filled in both languages.
    const walk = (value: unknown): void => {
      if (value && typeof value === "object" && !Array.isArray(value) && "en" in value && "id" in value) {
        expect(nonEmpty(value as { en: string; id: string })).toBe(true);
        return;
      }
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === "object") Object.values(value).forEach(walk);
    };
    walk(lesson);
  });

  it.each(lessons.map((lesson) => [lesson.slug, lesson] as const))("%s has valid checks and references", (_slug, lesson) => {
    for (const question of lesson.knowledgeCheck) {
      expect(question.options.length).toBeGreaterThanOrEqual(2);
      expect(question.correctIndex).toBeGreaterThanOrEqual(0);
      expect(question.correctIndex).toBeLessThan(question.options.length);
    }
    for (const reference of lesson.references) {
      expect(reference.url).toMatch(/^https:\/\//);
      expect(reference.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("only claims topics from its track's syllabus", () => {
    for (const track of tracks) {
      const syllabus = new Set(track.topics.map((topic) => topic.en));
      for (const lesson of getModules(track.slug).flatMap((m) => m.lessons)) {
        for (const topic of lesson.topics) expect(syllabus.has(topic)).toBe(true);
      }
    }
  });
});

describe("catalog navigation", () => {
  it("orders lessons and links previous / next", () => {
    expect(lessonIndex.map((ref) => ref.order)).toEqual(lessonIndex.map((_, i) => i));
    const first = lessonIndex[0]!;
    const context = getLessonContext(first.slug)!;
    expect(context.previous).toBeNull();
    expect(context.next?.slug).toBe(lessonIndex[1]?.slug);
    expect(getLessonContext("does-not-exist")).toBeNull();
  });

  it("lists uncovered syllabus topics as upcoming", () => {
    const t01 = tracks[0]!;
    const upcoming = upcomingTopics(t01).map((topic) => topic.en);
    expect(upcoming).not.toContain("Ohm's Law");
    expect(upcoming).toContain("Capacitors");
  });

  it("uses section ids that are unique", () => {
    expect(new Set(lessonSections).size).toBe(lessonSections.length);
  });
});
