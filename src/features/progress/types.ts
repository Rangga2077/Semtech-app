import { z } from "zod";
import { lessonSections, type LessonSection } from "@/features/curriculum/types";

export type ProgressStatus = "not_started" | "in_progress" | "completed";

/** One learner's progress on one lesson, keyed by lesson slug in the app. */
export interface ProgressRecord {
  lessonSlug: string;
  status: ProgressStatus;
  completionPercent: number;
  lastPosition: string | null;
  completedAt: string | null;
  updatedAt: string;
}

export type ProgressMap = Record<string, ProgressRecord>;

/** A change requested by the UI. All fields optional; merged with `mergeProgress`. */
export interface ProgressUpdate {
  completionPercent?: number;
  lastPosition?: LessonSection | null;
  markComplete?: boolean;
}

/** Reading progress tops out here; only an explicit "mark complete" reaches 100. */
export const READING_PROGRESS_CAP = 95;

export const progressUpdateSchema = z.object({
  lessonSlug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(120),
  completionPercent: z.number().int().min(0).max(100).optional(),
  lastPosition: z.enum(lessonSections).nullable().optional(),
  markComplete: z.boolean().optional(),
});

export type ProgressUpdateInput = z.infer<typeof progressUpdateSchema>;

export const progressRecordSchema = z.object({
  lessonSlug: z.string(),
  status: z.enum(["not_started", "in_progress", "completed"]),
  completionPercent: z.number().int().min(0).max(100),
  lastPosition: z.string().nullable(),
  completedAt: z.string().nullable(),
  updatedAt: z.string(),
});
