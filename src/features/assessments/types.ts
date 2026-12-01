import { z } from "zod";

export const PASSING_SCORE = 70;
export const MAX_QUESTIONS = 50;

export const quizSubmissionSchema = z.object({
  lessonSlug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(120),
  answers: z.array(z.number().int().min(0).max(20)).min(1).max(MAX_QUESTIONS),
});

export type QuizSubmission = z.infer<typeof quizSubmissionSchema>;

/** One recorded quiz attempt, keyed by lesson slug in the app. */
export interface QuizAttempt {
  id: string;
  lessonSlug: string;
  score: number;
  completedAt: string;
}

export const quizAttemptSchema = z.object({
  id: z.string(),
  lessonSlug: z.string(),
  score: z.number().int().min(0).max(100),
  completedAt: z.string(),
});

/** Per-question feedback returned after submission (answers revealed only now). */
export interface QuestionResult {
  correct: boolean;
  correctIndex: number;
  explanation: string;
}

export type QuizSaveStatus = "saved-cloud" | "saved-device" | "not-saved-signed-out" | "not-saved-error";

export type SubmitQuizResult =
  | {
      ok: true;
      score: number;
      passed: boolean;
      results: QuestionResult[];
      /** Present when the attempt was recorded in the cloud. */
      attempt: QuizAttempt | null;
      status: QuizSaveStatus;
    }
  | { ok: false; reason: "invalid" | "rate-limited" };
