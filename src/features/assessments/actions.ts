"use server";

import { getLocale } from "next-intl/server";
import { headers } from "next/headers";
import { getLessonContext } from "@/features/curriculum/catalog";
import { getProgressMode } from "@/lib/auth/session";
import { createRateLimiter } from "@/lib/rate-limit";
import { getServerSupabase } from "@/lib/supabase/server";
import { submitCloudAttempt } from "./cloud";
import { buildResults, isPassing, scoreAnswers } from "./scoring";
import { quizSubmissionSchema, type SubmitQuizResult } from "./types";

// 30 submissions per 10 minutes per user (or per client address when signed out).
const limiter = createRateLimiter({ limit: 30, windowMs: 10 * 60 * 1000 });

/**
 * Score a knowledge check. The client sends only its chosen option indexes;
 * answers and explanations are revealed only in the response.
 *  - cloud: the database scores and records the attempt (authoritative)
 *  - device / signed-out: scored here on the server from the curriculum
 *    source; the device stores it (demo) or nothing is stored (signed out)
 */
export async function submitQuizAction(input: unknown): Promise<SubmitQuizResult> {
  const parsed = quizSubmissionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const context = getLessonContext(parsed.data.lessonSlug);
  const questions = context?.lesson.knowledgeCheck;
  if (!questions || parsed.data.answers.length !== questions.length) return { ok: false, reason: "invalid" };

  const { mode, user } = await getProgressMode();
  const h = await headers();
  const rateKey = user?.id ?? h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "local";
  if (!limiter.take(`quiz:${rateKey}`)) return { ok: false, reason: "rate-limited" };

  const locale = await getLocale();
  const local = scoreAnswers(questions, parsed.data.answers, locale);

  if (mode === "cloud" && user) {
    const supabase = await getServerSupabase();
    const cloud = supabase ? await submitCloudAttempt(supabase, parsed.data.lessonSlug, parsed.data.answers) : null;
    if (cloud?.ok) {
      return {
        ok: true,
        score: cloud.attempt.score,
        passed: isPassing(cloud.attempt.score),
        results: buildResults(questions, cloud.correctFlags, locale),
        attempt: cloud.attempt,
        status: "saved-cloud",
      };
    }
    // The learner still gets feedback, but nothing is shown as saved.
    return { ok: true, score: local.score, passed: isPassing(local.score), results: local.results, attempt: null, status: "not-saved-error" };
  }

  return {
    ok: true,
    score: local.score,
    passed: isPassing(local.score),
    results: local.results,
    attempt: null,
    status: mode === "device" ? "saved-device" : "not-saved-signed-out",
  };
}
