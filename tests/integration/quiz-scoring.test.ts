import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { lessonIndex, getLessonContext } from "@/features/curriculum/catalog";
import { contentId } from "@/features/curriculum/ids";
import { generateSeedSql } from "@/features/curriculum/seed";
import { asUser, createSupabaseLikeDb } from "../support/pglite-supabase";

const ALICE = "00000000-0000-4000-8000-00000000a11c";
const BOB = "00000000-0000-4000-8000-000000000b0b";

let db: PGlite;
const lesson = getLessonContext(lessonIndex[0]!.slug)!.lesson;
const quizId = contentId.quiz(lesson.slug);
const correct = lesson.knowledgeCheck.map((q) => q.correctIndex);
const wrong = lesson.knowledgeCheck.map((q) => (q.correctIndex + 1) % q.options.length);

async function submit(userId: string | null, answers: unknown) {
  return asUser(db, userId, () =>
    db.query<{ result: { score: number; correct: boolean[]; attempt_id: string } }>(
      "select public.submit_quiz_attempt($1, $2::jsonb) as result",
      [quizId, JSON.stringify(answers)],
    ),
  );
}

beforeAll(async () => {
  db = await createSupabaseLikeDb();
  await db.exec(`insert into auth.users (id, email) values ('${ALICE}', 'a@example.test'), ('${BOB}', 'b@example.test');`);
  await db.exec(generateSeedSql());
}, 60_000);

describe("submit_quiz_attempt", () => {
  it("scores all-correct answers as 100 and records the attempt", async () => {
    const result = (await submit(ALICE, correct)).rows[0]!.result;
    expect(result.score).toBe(100);
    expect(result.correct.every(Boolean)).toBe(true);
    const stored = await asUser(db, ALICE, () =>
      db.query<{ score: number }>("select score from public.quiz_attempts where id = $1", [result.attempt_id]),
    );
    expect(stored.rows[0]?.score).toBe(100);
  });

  it("scores wrong answers as 0 and reports which were wrong", async () => {
    const result = (await submit(ALICE, wrong)).rows[0]!.result;
    expect(result.score).toBe(0);
    expect(result.correct.some(Boolean)).toBe(false);
  });

  it("computes partial scores", async () => {
    const mixed = correct.map((answer, i) => (i === 0 ? wrong[0] : answer));
    const result = (await submit(ALICE, mixed)).rows[0]!.result;
    expect(result.score).toBe(Math.round((100 * (correct.length - 1)) / correct.length));
    expect(result.correct[0]).toBe(false);
  });

  it("treats malformed answers as wrong rather than crashing", async () => {
    const garbage = correct.map((_, i) => (i === 0 ? "x" : i === 1 ? 1.5 : i === 2 ? -1 : correct[i]));
    const result = (await submit(ALICE, garbage)).rows[0]!.result;
    expect(result.correct.slice(0, 3)).toEqual([false, false, false]);
  });

  it("rejects the wrong number of answers", async () => {
    await expect(submit(ALICE, [0])).rejects.toThrow(/expected/);
    await expect(submit(ALICE, { not: "an array" })).rejects.toThrow(/array/);
  });

  it("rejects unknown quizzes", async () => {
    await expect(
      asUser(db, ALICE, () =>
        db.query("select public.submit_quiz_attempt($1, '[0]'::jsonb)", ["00000000-0000-4000-8000-000000000000"]),
      ),
    ).rejects.toThrow(/quiz not found/);
  });

  it("cannot be called anonymously", async () => {
    await expect(submit(null, correct)).rejects.toThrow(/permission denied/);
  });

  it("clients still cannot write attempts or read answers directly", async () => {
    await expect(
      asUser(db, ALICE, () =>
        db.query("insert into public.quiz_attempts (user_id, quiz_id, score, answers) values ($1, $2, 100, '[]')", [ALICE, quizId]),
      ),
    ).rejects.toThrow(/permission denied/);
    await expect(asUser(db, ALICE, () => db.query("select correct_answer from public.questions"))).rejects.toThrow(
      /permission denied/,
    );
  });

  it("each user sees only their own attempts", async () => {
    await submit(BOB, correct);
    const alice = await asUser(db, ALICE, () => db.query<{ user_id: string }>("select user_id from public.quiz_attempts"));
    expect(alice.rows.length).toBeGreaterThan(0);
    expect(alice.rows.every((row) => row.user_id === ALICE)).toBe(true);
  });

  it("public lesson rows do not contain answer keys", async () => {
    const rows = await asUser(db, null, () =>
      db.query<{ content_en: unknown; content_id: unknown }>("select content_en, content_id from public.lessons"),
    );
    const text = JSON.stringify(rows.rows);
    expect(text).not.toContain("correctIndex");
    expect(text).not.toContain("knowledgeCheck");
  });
});
