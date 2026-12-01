import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { lessonIndex } from "@/features/curriculum/catalog";
import { contentId } from "@/features/curriculum/ids";
import type { QuizAttempt } from "./types";

const slugByQuizId = new Map(lessonIndex.map((ref) => [contentId.quiz(ref.slug), ref.slug]));

const rpcResultSchema = z.object({
  attempt_id: z.string(),
  score: z.number().int().min(0).max(100),
  correct: z.array(z.boolean()),
  completed_at: z.string(),
});

export type CloudSubmitResult =
  | { ok: true; attempt: QuizAttempt; correctFlags: boolean[] }
  | { ok: false; reason: "unavailable" | "not_seeded" | "mismatch" };

/** Score and record an attempt via the database function (authoritative in cloud mode). */
export async function submitCloudAttempt(
  supabase: SupabaseClient,
  lessonSlug: string,
  answers: number[],
): Promise<CloudSubmitResult> {
  try {
    const { data, error } = await supabase.rpc("submit_quiz_attempt", {
      p_quiz_id: contentId.quiz(lessonSlug),
      p_answers: answers,
    });
    if (error) {
      // P0002: quiz not found (not seeded); 22023: answer count differs from the seeded quiz.
      if (error.code === "P0002") return { ok: false, reason: "not_seeded" };
      if (error.code === "22023") return { ok: false, reason: "mismatch" };
      return { ok: false, reason: "unavailable" };
    }
    const parsed = rpcResultSchema.safeParse(data);
    if (!parsed.success) return { ok: false, reason: "unavailable" };
    return {
      ok: true,
      correctFlags: parsed.data.correct,
      attempt: { id: parsed.data.attempt_id, lessonSlug, score: parsed.data.score, completedAt: parsed.data.completed_at },
    };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

/** The signed-in user's attempts (RLS restricts rows to their own). */
export async function loadCloudAttempts(supabase: SupabaseClient, userId: string): Promise<QuizAttempt[] | null> {
  try {
    const { data, error } = await supabase
      .from("quiz_attempts")
      .select("id, quiz_id, score, completed_at")
      .eq("user_id", userId)
      .order("completed_at", { ascending: false })
      .limit(500);
    if (error) return null;
    return (data ?? []).flatMap((row: { id: string; quiz_id: string; score: number; completed_at: string }) => {
      const lessonSlug = slugByQuizId.get(row.quiz_id);
      return lessonSlug ? [{ id: row.id, lessonSlug, score: row.score, completedAt: row.completed_at }] : [];
    });
  } catch {
    return null;
  }
}
