import { describe, expect, it } from "vitest";
import { ATTEMPTS_KEY, AttemptStore } from "@/features/assessments/attempt-store";
import { isPassing, percentScore, scoreAnswers, summarizeAttempts } from "@/features/assessments/scoring";
import { quizSubmissionSchema, type QuizAttempt } from "@/features/assessments/types";
import { getLessonContext, lessonIndex } from "@/features/curriculum/catalog";
import { lessonBody } from "@/features/curriculum/seed";
import type { StorageLike } from "@/features/progress/device-store";
import { createRateLimiter } from "@/lib/rate-limit";
import { randomId } from "@/lib/utils/id";

const lesson = getLessonContext(lessonIndex[0]!.slug)!.lesson;
const correct = lesson.knowledgeCheck.map((q) => q.correctIndex);

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

describe("scoring", () => {
  it("rounds percentages like the database (Math.round of 100·c/n)", () => {
    expect(percentScore(2, 3)).toBe(67);
    expect(percentScore(1, 3)).toBe(33);
    expect(percentScore(0, 0)).toBe(0);
  });

  it("scores answers and reveals explanations in the chosen language", () => {
    const result = scoreAnswers(lesson.knowledgeCheck, correct, "id");
    expect(result.score).toBe(100);
    expect(result.results[0]?.explanation).toBe(lesson.knowledgeCheck[0]?.explanation.id);
    const wrong = scoreAnswers(lesson.knowledgeCheck, correct.map((c) => c + 1), "en");
    expect(wrong.score).toBe(0);
    expect(wrong.correctFlags.every((f) => !f)).toBe(true);
  });

  it("passes at 70 %", () => {
    expect(isPassing(70)).toBe(true);
    expect(isPassing(69)).toBe(false);
  });
});

describe("quiz submission validation", () => {
  it("accepts option indexes and rejects anything else", () => {
    expect(quizSubmissionSchema.safeParse({ lessonSlug: lesson.slug, answers: [0, 1, 2] }).success).toBe(true);
    expect(quizSubmissionSchema.safeParse({ lessonSlug: lesson.slug, answers: [] }).success).toBe(false);
    expect(quizSubmissionSchema.safeParse({ lessonSlug: lesson.slug, answers: [1.5] }).success).toBe(false);
    expect(quizSubmissionSchema.safeParse({ lessonSlug: lesson.slug, answers: [-1] }).success).toBe(false);
    expect(quizSubmissionSchema.safeParse({ lessonSlug: "../etc", answers: [0] }).success).toBe(false);
    expect(quizSubmissionSchema.safeParse({ lessonSlug: lesson.slug, answers: [0], score: 100 }).data).not.toHaveProperty("score");
  });
});

describe("summarizeAttempts", () => {
  const [a, b] = lessonIndex;
  const attempts: QuizAttempt[] = [
    { id: "1", lessonSlug: a!.slug, score: 50, completedAt: "2026-11-29T08:00:00Z" },
    { id: "2", lessonSlug: a!.slug, score: 100, completedAt: "2026-11-29T09:00:00Z" },
    { id: "3", lessonSlug: b!.slug, score: 60, completedAt: "2026-11-29T10:00:00Z" },
    { id: "4", lessonSlug: "removed-lesson", score: 90, completedAt: "2026-11-29T11:00:00Z" },
  ];

  it("reports nothing for a new learner", () => {
    const s = summarizeAttempts([], lessonIndex);
    expect(s).toMatchObject({ attemptedQuizzes: 0, passedQuizzes: 0, totalAttempts: 0, averageBest: null });
  });

  it("uses best scores, ignores unknown lessons and orders the timeline", () => {
    const s = summarizeAttempts(attempts, lessonIndex);
    expect(s.totalAttempts).toBe(3);
    expect(s.attemptedQuizzes).toBe(2);
    expect(s.passedQuizzes).toBe(1);
    expect(s.averageBest).toBe(80); // (100 + 60) / 2
    expect(s.timeline.map((x) => x.id)).toEqual(["1", "2", "3"]);
    expect(s.recent[0]?.id).toBe("3");
    expect(s.perLesson.find((p) => p.ref.slug === a!.slug)).toMatchObject({ attempts: 2, best: 100, passed: true });
  });
});

describe("AttemptStore", () => {
  const attempt: QuizAttempt = { id: "x1", lessonSlug: lesson.slug, score: 75, completedAt: "2026-11-29T08:00:00Z" };

  it("device mode persists attempts and reloads them", () => {
    const storage = memoryStorage();
    const store = new AttemptStore("device", [], () => storage);
    store.start();
    expect(store.record(attempt)).toBe(true);
    const reloaded = new AttemptStore("device", [], () => storage);
    reloaded.start();
    expect(reloaded.getSnapshot().attempts).toEqual([attempt]);
    expect(storage.data.has(ATTEMPTS_KEY)).toBe(true);
  });

  it("reports when the browser refuses storage", () => {
    const refusing: StorageLike = { getItem: () => null, setItem: () => { throw new Error("quota"); }, removeItem: () => undefined };
    const store = new AttemptStore("device", [], () => refusing);
    store.start();
    expect(store.record(attempt)).toBe(false);
  });

  it("cloud mode merges server attempts without duplicates", () => {
    const store = new AttemptStore("cloud", [attempt], () => null);
    store.hydrate([attempt, { ...attempt, id: "x2" }]);
    expect(store.getSnapshot().attempts.map((a) => a.id)).toEqual(["x1", "x2"]);
  });

  it("signed-out mode records nothing", () => {
    const store = new AttemptStore("signed-out", [], () => null);
    expect(store.record(attempt)).toBe(false);
    expect(store.getSnapshot().attempts).toEqual([]);
  });
});

describe("rate limiter", () => {
  it("allows up to the limit within the window, then blocks, then recovers", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(limiter.take("u", 0)).toBe(true);
    expect(limiter.take("u", 10)).toBe(true);
    expect(limiter.take("u", 20)).toBe(false);
    expect(limiter.take("other", 20)).toBe(true);
    expect(limiter.take("u", 1001)).toBe(true);
  });
});

describe("answer secrecy", () => {
  it("the public lesson body never contains the knowledge check", () => {
    for (const ref of lessonIndex) {
      const body = lessonBody(getLessonContext(ref.slug)!.lesson);
      expect(JSON.stringify(body)).not.toContain("correctIndex");
    }
  });
});

describe("randomId", () => {
  it("produces RFC 4122 v4 ids without crypto.randomUUID", () => {
    expect(randomId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(randomId()).not.toBe(randomId());
  });
});
