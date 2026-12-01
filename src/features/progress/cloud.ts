import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { lessonIndex } from "@/features/curriculum/catalog";
import { contentId } from "@/features/curriculum/ids";
import type { ProgressMap, ProgressRecord, ProgressStatus } from "./types";

interface ProgressRow {
  lesson_id: string;
  status: ProgressStatus;
  completion_percent: number;
  last_position: string | null;
  completed_at: string | null;
  updated_at: string;
}

const PROGRESS_COLUMNS = "lesson_id, status, completion_percent, last_position, completed_at, updated_at";

const slugByLessonId = new Map(lessonIndex.map((ref) => [contentId.lesson(ref.slug), ref.slug]));

function toRecord(row: ProgressRow): ProgressRecord | null {
  const lessonSlug = slugByLessonId.get(row.lesson_id);
  if (!lessonSlug) return null; // a lesson no longer in the bundled curriculum
  return {
    lessonSlug,
    status: row.status,
    completionPercent: row.completion_percent,
    lastPosition: row.last_position,
    completedAt: row.completed_at,
    updatedAt: row.updated_at,
  };
}

export type CloudResult<T> = { ok: true; data: T } | { ok: false; reason: "unavailable" | "not_seeded" };

/** All progress rows for the signed-in user (RLS limits rows to their own). */
export async function loadCloudProgress(supabase: SupabaseClient, userId: string): Promise<CloudResult<ProgressMap>> {
  try {
    const { data, error } = await supabase.from("user_progress").select(PROGRESS_COLUMNS).eq("user_id", userId);
    if (error) return { ok: false, reason: "unavailable" };
    const map: ProgressMap = {};
    for (const row of (data ?? []) as ProgressRow[]) {
      const record = toRecord(row);
      if (record) map[record.lessonSlug] = record;
    }
    return { ok: true, data: map };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function loadCloudRecord(
  supabase: SupabaseClient,
  userId: string,
  lessonSlug: string,
): Promise<CloudResult<ProgressRecord | undefined>> {
  try {
    const { data, error } = await supabase
      .from("user_progress")
      .select(PROGRESS_COLUMNS)
      .eq("user_id", userId)
      .eq("lesson_id", contentId.lesson(lessonSlug))
      .maybeSingle();
    if (error) return { ok: false, reason: "unavailable" };
    return { ok: true, data: data ? (toRecord(data as ProgressRow) ?? undefined) : undefined };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function writeCloudRecord(
  supabase: SupabaseClient,
  userId: string,
  record: ProgressRecord,
): Promise<CloudResult<ProgressRecord>> {
  try {
    const { data, error } = await supabase
      .from("user_progress")
      .upsert(
        {
          user_id: userId,
          lesson_id: contentId.lesson(record.lessonSlug),
          status: record.status,
          completion_percent: record.completionPercent,
          last_position: record.lastPosition,
          completed_at: record.completedAt,
        },
        { onConflict: "user_id,lesson_id" },
      )
      .select(PROGRESS_COLUMNS)
      .single();
    // 23503: foreign key violation, i.e. the lessons table has not been seeded.
    if (error) return { ok: false, reason: error.code === "23503" ? "not_seeded" : "unavailable" };
    const saved = toRecord(data as ProgressRow);
    return saved ? { ok: true, data: saved } : { ok: false, reason: "unavailable" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
