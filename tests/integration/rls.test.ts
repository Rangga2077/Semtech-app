import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { asUser, createSupabaseLikeDb } from "../support/pglite-supabase";

const ALICE = "00000000-0000-4000-8000-00000000a11c";
const BOB = "00000000-0000-4000-8000-000000000b0b";

let db: PGlite;
let lessonId: string;
let draftLessonId: string;
let quizId: string;

beforeAll(async () => {
  db = await createSupabaseLikeDb();
  await db.exec(`
    insert into auth.users (id, email, raw_user_meta_data) values
      ('${ALICE}', 'alice@example.test', '{"preferred_language":"id","display_name":"Alice"}'),
      ('${BOB}', 'bob@example.test', '{}');
    insert into public.tracks (slug, code, title_en, title_id, published) values
      ('engineering-fundamentals', 'T01', 'Engineering Fundamentals', 'Dasar-Dasar Teknik', true),
      ('hidden-track', 'T99', 'Hidden', 'Tersembunyi', false);
    insert into public.modules (track_id, slug, title_en, title_id)
      select id, 'electrical-basics', 'Electrical basics', 'Dasar kelistrikan' from public.tracks where code = 'T01';
    insert into public.lessons (module_id, slug, title_en, title_id, estimated_minutes, published)
      select id, 'voltage-and-current', 'Voltage', 'Tegangan', 30, true from public.modules;
    insert into public.lessons (module_id, slug, title_en, title_id, estimated_minutes, published)
      select id, 'draft-lesson', 'Draft', 'Draf', 30, false from public.modules;
    insert into public.quizzes (lesson_id, title_en, title_id)
      select id, 'Check', 'Cek' from public.lessons where slug = 'voltage-and-current';
    insert into public.questions (quiz_id, question_en, question_id, options_en, options_id, correct_answer, explanation_en, explanation_id)
      select id, 'Q?', 'P?', '["a","b"]', '["a","b"]', 1, 'because', 'karena' from public.quizzes;
  `);
  lessonId = (await db.query<{ id: string }>("select id from public.lessons where slug = 'voltage-and-current'")).rows[0]!.id;
  draftLessonId = (await db.query<{ id: string }>("select id from public.lessons where slug = 'draft-lesson'")).rows[0]!.id;
  quizId = (await db.query<{ id: string }>("select id from public.quizzes")).rows[0]!.id;
}, 60_000);

describe("sign-up trigger", () => {
  it("creates a profile and preferences with the chosen language", async () => {
    const profile = await db.query<{ preferred_language: string; display_name: string }>(
      `select preferred_language, display_name from public.profiles where id = '${ALICE}'`,
    );
    expect(profile.rows[0]).toEqual({ preferred_language: "id", display_name: "Alice" });
    const prefs = await db.query<{ weekly_goal_minutes: number }>(
      `select weekly_goal_minutes from public.user_preferences where user_id = '${BOB}'`,
    );
    expect(prefs.rows[0]?.weekly_goal_minutes).toBe(450);
  });
});

describe("public curriculum", () => {
  it("anonymous visitors see only published tracks and lessons", async () => {
    const tracks = await asUser(db, null, () => db.query<{ code: string }>("select code from public.tracks"));
    expect(tracks.rows.map((r) => r.code)).toEqual(["T01"]);
    const lessons = await asUser(db, null, () => db.query<{ slug: string }>("select slug from public.lessons"));
    expect(lessons.rows.map((r) => r.slug)).toEqual(["voltage-and-current"]);
  });

  it("nobody can write curriculum through the API", async () => {
    await expect(
      asUser(db, ALICE, () => db.query("update public.lessons set title_en = 'hacked'")),
    ).rejects.toThrow(/permission denied/);
    await expect(
      asUser(db, null, () =>
        db.query("insert into public.tracks (slug, code, title_en, title_id) values ('x', 'T50', 'x', 'x')"),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("quiz answers and explanations are not readable by clients", async () => {
    await expect(
      asUser(db, ALICE, () => db.query("select correct_answer from public.questions")),
    ).rejects.toThrow(/permission denied/);
    await expect(
      asUser(db, null, () => db.query("select explanation_en from public.questions")),
    ).rejects.toThrow(/permission denied/);
    const visible = await asUser(db, ALICE, () =>
      db.query<{ question_en: string }>("select question_en from public.questions"),
    );
    expect(visible.rows).toHaveLength(1);
  });
});

describe("personal data isolation", () => {
  it("a user can record their own progress", async () => {
    await asUser(db, ALICE, () =>
      db.query(
        "insert into public.user_progress (user_id, lesson_id, status, completion_percent) values ($1, $2, 'in_progress', 40)",
        [ALICE, lessonId],
      ),
    );
    const own = await asUser(db, ALICE, () => db.query("select * from public.user_progress"));
    expect(own.rows).toHaveLength(1);
  });

  it("another user cannot read, change or delete it", async () => {
    const seen = await asUser(db, BOB, () => db.query("select * from public.user_progress"));
    expect(seen.rows).toHaveLength(0);

    const updated = await asUser(db, BOB, () =>
      db.query("update public.user_progress set completion_percent = 0 where user_id = $1", [ALICE]),
    );
    expect(updated.affectedRows ?? 0).toBe(0);

    const deleted = await asUser(db, BOB, () =>
      db.query("delete from public.user_progress where user_id = $1", [ALICE]),
    );
    expect(deleted.affectedRows ?? 0).toBe(0);

    const stillThere = await db.query<{ completion_percent: number }>(
      `select completion_percent from public.user_progress where user_id = '${ALICE}'`,
    );
    expect(stillThere.rows[0]?.completion_percent).toBe(40);
  });

  it("a user cannot write rows for someone else", async () => {
    await expect(
      asUser(db, BOB, () =>
        db.query("insert into public.user_progress (user_id, lesson_id) values ($1, $2)", [ALICE, lessonId]),
      ),
    ).rejects.toThrow(/row-level security/);
    await expect(
      asUser(db, BOB, () =>
        db.query("insert into public.notes (user_id, title) values ($1, 'mine now')", [ALICE]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("anonymous visitors cannot touch personal tables", async () => {
    await expect(asUser(db, null, () => db.query("select * from public.user_progress"))).rejects.toThrow(
      /permission denied/,
    );
    await expect(asUser(db, null, () => db.query("select * from public.profiles"))).rejects.toThrow(
      /permission denied/,
    );
  });

  it("clients cannot record quiz scores", async () => {
    await expect(
      asUser(db, ALICE, () =>
        db.query("insert into public.quiz_attempts (user_id, quiz_id, score, answers) values ($1, $2, 100, '[]')", [
          ALICE,
          quizId,
        ]),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("clients cannot set a project score", async () => {
    await db.exec(`
      insert into public.projects (slug, code, title_en, title_id, published)
      values ('basic-electrical-circuit', 'P01', 'Circuit', 'Rangkaian', true);
    `);
    const projectId = (await db.query<{ id: string }>("select id from public.projects")).rows[0]!.id;
    await expect(
      asUser(db, ALICE, () =>
        db.query("insert into public.project_submissions (user_id, project_id, score) values ($1, $2, 100)", [
          ALICE,
          projectId,
        ]),
      ),
    ).rejects.toThrow(/row-level security/);
    await asUser(db, ALICE, () =>
      db.query("insert into public.project_submissions (user_id, project_id, submission_content) values ($1, $2, 'draft')", [
        ALICE,
        projectId,
      ]),
    );
    await expect(
      asUser(db, ALICE, () => db.query("update public.project_submissions set score = 100")),
    ).rejects.toThrow(/permission denied/);
  });

  it("tutor messages are visible only inside the owner's conversations", async () => {
    const conversation = await asUser(db, ALICE, () =>
      db.query<{ id: string }>("insert into public.tutor_conversations (user_id, title) values ($1, 'Ohm') returning id", [
        ALICE,
      ]),
    );
    const conversationId = conversation.rows[0]!.id;
    await asUser(db, ALICE, () =>
      db.query("insert into public.tutor_messages (conversation_id, role, content) values ($1, 'user', 'hi')", [
        conversationId,
      ]),
    );
    const bobSees = await asUser(db, BOB, () => db.query("select * from public.tutor_messages"));
    expect(bobSees.rows).toHaveLength(0);
    await expect(
      asUser(db, BOB, () =>
        db.query("insert into public.tutor_messages (conversation_id, role, content) values ($1, 'user', 'x')", [
          conversationId,
        ]),
      ),
    ).rejects.toThrow(/row-level security/);
  });
});

describe("integrity constraints", () => {
  it("completed progress must be 100 % with a timestamp", async () => {
    await expect(
      db.query(
        "insert into public.user_progress (user_id, lesson_id, status, completion_percent, completed_at) values ($1, $2, 'completed', 50, now())",
        [BOB, lessonId],
      ),
    ).rejects.toThrow(/check constraint/);
  });

  it("progress on unpublished lessons is still owner-scoped", async () => {
    await asUser(db, BOB, () =>
      db.query("insert into public.user_progress (user_id, lesson_id) values ($1, $2)", [BOB, draftLessonId]),
    );
    const aliceSees = await asUser(db, ALICE, () =>
      db.query("select * from public.user_progress where lesson_id = $1", [draftLessonId]),
    );
    expect(aliceSees.rows).toHaveLength(0);
  });
});
