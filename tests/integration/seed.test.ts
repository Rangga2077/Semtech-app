import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lessonIndex } from "@/features/curriculum/catalog";
import { contentId } from "@/features/curriculum/ids";
import { generateSeedSql } from "@/features/curriculum/seed";
import { asUser, createSupabaseLikeDb } from "../support/pglite-supabase";

describe("seed", () => {
  it("committed supabase/seed.sql matches the curriculum source", () => {
    const committed = readFileSync(join(process.cwd(), "supabase", "seed.sql"), "utf8");
    expect(committed).toBe(generateSeedSql());
  });

  it("applies cleanly, twice, and exposes lessons publicly", async () => {
    const db = await createSupabaseLikeDb();
    const sql = generateSeedSql();
    await db.exec(sql);
    await db.exec(sql); // idempotent

    const counts = await db.query<{ tracks: number; lessons: number; questions: number }>(`
      select (select count(*)::int from public.tracks) as tracks,
             (select count(*)::int from public.lessons) as lessons,
             (select count(*)::int from public.questions) as questions
    `);
    expect(counts.rows[0]?.tracks).toBe(8);
    expect(counts.rows[0]?.lessons).toBe(lessonIndex.length);
    expect(counts.rows[0]?.questions).toBeGreaterThan(0);

    const first = lessonIndex[0]!;
    const row = await asUser(db, null, () =>
      db.query<{ id: string; title_id: string; content_id: { objectives: string[] } }>(
        "select id, title_id, content_id from public.lessons where slug = $1",
        [first.slug],
      ),
    );
    expect(row.rows[0]?.id).toBe(contentId.lesson(first.slug));
    expect(row.rows[0]?.title_id).toBe(first.title.id);
    expect(typeof row.rows[0]?.content_id.objectives[0]).toBe("string");
  }, 60_000);
});
