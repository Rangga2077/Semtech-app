import type { CheckQuestion } from "@/features/curriculum/types";
import type { LessonRef } from "@/features/curriculum/catalog";
import type { Locale } from "@/lib/i18n/config";
import { PASSING_SCORE, type QuestionResult, type QuizAttempt } from "./types";

/** Percentage score, rounded the same way as the database function. */
export function percentScore(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((100 * correct) / total);
}

/**
 * Score answers against a question list. Used for demo / signed-out mode;
 * in cloud mode the database function `submit_quiz_attempt` is authoritative.
 */
export function scoreAnswers(
  questions: readonly CheckQuestion[],
  answers: readonly number[],
  locale: Locale,
): { score: number; correctFlags: boolean[]; results: QuestionResult[] } {
  const correctFlags = questions.map((question, i) => answers[i] === question.correctIndex);
  return {
    score: percentScore(correctFlags.filter(Boolean).length, questions.length),
    correctFlags,
    results: buildResults(questions, correctFlags, locale),
  };
}

export function buildResults(questions: readonly CheckQuestion[], correctFlags: readonly boolean[], locale: Locale): QuestionResult[] {
  return questions.map((question, i) => ({
    correct: Boolean(correctFlags[i]),
    correctIndex: question.correctIndex,
    explanation: question.explanation[locale],
  }));
}

export function isPassing(score: number): boolean {
  return score >= PASSING_SCORE;
}

export interface LessonQuizStats {
  ref: LessonRef;
  attempts: number;
  best: number | null;
  last: QuizAttempt | null;
  passed: boolean;
}

export interface AssessmentSummary {
  totalQuizzes: number;
  attemptedQuizzes: number;
  passedQuizzes: number;
  totalAttempts: number;
  /** Mean of best scores over attempted quizzes. */
  averageBest: number | null;
  perLesson: LessonQuizStats[];
  /** Most recent first. */
  recent: QuizAttempt[];
  /** Chronological, for charts. */
  timeline: QuizAttempt[];
}

/** Aggregate recorded attempts. Only recorded data is used; nothing is estimated. */
export function summarizeAttempts(attempts: readonly QuizAttempt[], lessons: readonly LessonRef[]): AssessmentSummary {
  const known = new Set(lessons.map((l) => l.slug));
  const valid = attempts.filter((a) => known.has(a.lessonSlug));
  const timeline = [...valid].sort((a, b) => (a.completedAt < b.completedAt ? -1 : a.completedAt > b.completedAt ? 1 : 0));

  const perLesson = lessons.map((ref) => {
    const own = timeline.filter((a) => a.lessonSlug === ref.slug);
    const best = own.length ? Math.max(...own.map((a) => a.score)) : null;
    return {
      ref,
      attempts: own.length,
      best,
      last: own.at(-1) ?? null,
      passed: best !== null && isPassing(best),
    };
  });

  const attempted = perLesson.filter((p) => p.best !== null);
  return {
    totalQuizzes: lessons.length,
    attemptedQuizzes: attempted.length,
    passedQuizzes: perLesson.filter((p) => p.passed).length,
    totalAttempts: valid.length,
    averageBest: attempted.length
      ? Math.round(attempted.reduce((sum, p) => sum + (p.best ?? 0), 0) / attempted.length)
      : null,
    perLesson,
    recent: [...timeline].reverse(),
    timeline,
  };
}
