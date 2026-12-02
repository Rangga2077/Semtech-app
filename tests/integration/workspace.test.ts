import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { asUser, createSupabaseLikeDb } from "../support/pglite-supabase";

/** Phase 6 columns and their access rules (migration 20261201090000_workspace.sql). */

const ALICE = "00000000-0000-4000-8000-00000000a11c";
const BOB = "00000000-0000-4000-8000-000000000b0b";

let db: PGlite;
let projectId: string;

beforeAll(async () => {
  db = await createSupabaseLikeDb();
  await db.exec(`
    insert into auth.users (id, email, raw_user_meta_data) values
      ('${ALICE}', 'alice@example.test', '{}'),
      ('${BOB}', 'bob@example.test', '{}');
    insert into public.projects (slug, code, title_en, title_id, published) values
      ('basic-electrical-circuit', 'P01', 'Basic Electrical Circuit', 'Rangkaian Listrik Dasar', true);
  `);
  projectId = (await db.query<{ id: string }>("select id from public.projects")).rows[0]!.id;
}, 60_000);

describe("project work", () => {
  it("lets the owner store task progress and reflection, but never a score", async () => {
    await asUser(db, ALICE, () =>
      db.query("insert into public.project_submissions (project_id, submission_content, completed_tasks, reflection) values ($1, 'table', '{series-hand}', 'learned')", [projectId]),
    );
    await asUser(db, ALICE, () =>
      db.query("update public.project_submissions set completed_tasks = '{series-hand,series-sim}', reflection = 'more', status = 'submitted', submitted_at = now() where project_id = $1", [projectId]),
    );
    const row = await asUser(db, ALICE, () => db.query<{ completed_tasks: string[]; reflection: string; status: string }>("select completed_tasks, reflection, status from public.project_submissions"));
    expect(row.rows[0]).toEqual({ completed_tasks: ["series-hand", "series-sim"], reflection: "more", status: "submitted" });

    await expect(asUser(db, ALICE, () => db.query("update public.project_submissions set score = 100"))).rejects.toThrow(/permission denied/);
    await expect(asUser(db, ALICE, () => db.query("insert into public.project_submissions (project_id, score) values ($1, 100)", [projectId]))).rejects.toThrow();
  });

  it("supports the optimistic lock used for conflict detection (updated_at changes on every write)", async () => {
    type Row = { updated_at: string };
    const before = (await asUser(db, ALICE, () => db.query<Row>("select updated_at::text from public.project_submissions"))).rows[0]!.updated_at;
    // A write from a stale editor (wrong updated_at) changes nothing...
    const stale = await asUser(db, ALICE, () =>
      db.query("update public.project_submissions set reflection = 'stale' where project_id = $1 and updated_at = '2000-01-01T00:00:00Z'", [projectId]),
    );
    expect(stale.affectedRows ?? 0).toBe(0);
    // ...and a write from the current version succeeds and moves updated_at on.
    await new Promise((resolve) => setTimeout(resolve, 5));
    const fresh = await asUser(db, ALICE, () =>
      db.query("update public.project_submissions set reflection = 'fresh' where project_id = $1 and updated_at = $2::timestamptz", [projectId, before]),
    );
    expect(fresh.affectedRows).toBe(1);
    const after = (await asUser(db, ALICE, () => db.query<Row>("select updated_at::text from public.project_submissions"))).rows[0]!.updated_at;
    expect(after).not.toBe(before);
  });

  it("hides one learner's work from another", async () => {
    const bobSees = await asUser(db, BOB, () => db.query("select * from public.project_submissions"));
    expect(bobSees.rows).toHaveLength(0);
    const updated = await asUser(db, BOB, () => db.query("update public.project_submissions set reflection = 'hacked'"));
    expect(updated.affectedRows ?? 0).toBe(0);
  });

  it("limits the number of completed tasks", async () => {
    const tooMany = `{${Array.from({ length: 51 }, (_, i) => `t${i}`).join(",")}}`;
    await expect(asUser(db, ALICE, () => db.query("update public.project_submissions set completed_tasks = $1", [tooMany]))).rejects.toThrow(/check/);
  });
});

describe("weekly plan and study log", () => {
  it("stores the owner's plan as a JSON array and rejects other shapes", async () => {
    const plan = JSON.stringify([{ day: "mon", minutes: 60, focus: "theory" }]);
    await asUser(db, ALICE, () => db.query("update public.user_preferences set weekly_plan = $1::jsonb, weekly_goal_minutes = 300 where user_id = $2", [plan, ALICE]));
    const prefs = await asUser(db, ALICE, () => db.query<{ weekly_plan: unknown; weekly_goal_minutes: number }>("select weekly_plan, weekly_goal_minutes from public.user_preferences"));
    expect(prefs.rows[0]).toEqual({ weekly_plan: [{ day: "mon", minutes: 60, focus: "theory" }], weekly_goal_minutes: 300 });
    await expect(asUser(db, ALICE, () => db.query(`update public.user_preferences set weekly_plan = '{"a":1}'::jsonb where user_id = $1`, [ALICE]))).rejects.toThrow(/check/);
    const bobUpdate = await asUser(db, BOB, () => db.query("update public.user_preferences set weekly_goal_minutes = 1 where user_id = $1", [ALICE]));
    expect(bobUpdate.affectedRows ?? 0).toBe(0);
  });

  it("stores a session note and keeps sessions private", async () => {
    await asUser(db, ALICE, () =>
      db.query("insert into public.study_sessions (started_at, duration_minutes, activity_type, note) values (now(), 45, 'theory', 'Ohm exercises')"),
    );
    const mine = await asUser(db, ALICE, () => db.query<{ note: string }>("select note from public.study_sessions"));
    expect(mine.rows.map((r) => r.note)).toEqual(["Ohm exercises"]);
    expect((await asUser(db, BOB, () => db.query("select * from public.study_sessions"))).rows).toHaveLength(0);
    await expect(asUser(db, ALICE, () => db.query(`insert into public.study_sessions (started_at, duration_minutes, activity_type, note) values (now(), 10, 'theory', $1)`, ["x".repeat(501)]))).rejects.toThrow(/check/);
  });
});
