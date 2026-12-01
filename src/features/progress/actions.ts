"use server";

import { getLessonContext } from "@/features/curriculum/catalog";
import { getCurrentUser } from "@/lib/auth/session";
import { getServerSupabase } from "@/lib/supabase/server";
import { loadCloudRecord, writeCloudRecord } from "./cloud";
import { mergeProgress } from "./rules";
import { progressUpdateSchema, type ProgressRecord } from "./types";

export type SaveProgressResult =
  | { ok: true; record: ProgressRecord }
  | { ok: false; reason: "invalid" | "unauthenticated" | "unavailable" | "not_seeded" };

/**
 * Save lesson progress for the signed-in user. The server identifies the
 * user from the session cookie, validates the input, reads the stored row
 * and applies the monotonic merge itself; the client never chooses the
 * user id or overwrites progress with a lower value.
 */
export async function saveLessonProgressAction(input: unknown): Promise<SaveProgressResult> {
  const parsed = progressUpdateSchema.safeParse(input);
  if (!parsed.success || !getLessonContext(parsed.data.lessonSlug)) return { ok: false, reason: "invalid" };

  const user = await getCurrentUser();
  const supabase = await getServerSupabase();
  if (!user || !supabase) return { ok: false, reason: "unauthenticated" };

  const { lessonSlug, ...update } = parsed.data;
  const existing = await loadCloudRecord(supabase, user.id, lessonSlug);
  if (!existing.ok) return { ok: false, reason: existing.reason };

  const merged = mergeProgress(existing.data, lessonSlug, update);
  const saved = await writeCloudRecord(supabase, user.id, merged);
  return saved.ok ? { ok: true, record: saved.data } : { ok: false, reason: saved.reason };
}
