"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckCircle2, XCircle } from "lucide-react";
import { useAttempts } from "@/components/assessments/attempts-provider";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { submitQuizAction } from "@/features/assessments/actions";
import { isPassing } from "@/features/assessments/scoring";
import { PASSING_SCORE, type QuestionResult, type QuizSaveStatus } from "@/features/assessments/types";
import { cn } from "@/lib/utils/cn";
import { randomId } from "@/lib/utils/id";

/** What the browser receives: questions and options only, never the answer key. */
export interface QuizQuestionView {
  question: string;
  options: string[];
}

type Outcome = { score: number; results: QuestionResult[]; status: QuizSaveStatus | "device-error" };

/**
 * The lesson's knowledge check. Answers are sent to the server for scoring;
 * correct answers and explanations come back only after submission.
 */
export function KnowledgeCheck({ lessonSlug, questions }: { lessonSlug: string; questions: QuizQuestionView[] }) {
  const t = useTranslations("lesson.check");
  const { record, attempts } = useAttempts();
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [error, setError] = useState<"invalid" | "rate-limited" | "network" | null>(null);
  const [pending, startTransition] = useTransition();

  const answeredAll = answers.every((answer) => answer !== null);
  const previousBest = attempts.filter((a) => a.lessonSlug === lessonSlug).reduce<number | null>((best, a) => (best === null || a.score > best ? a.score : best), null);

  function submit() {
    if (!answeredAll || pending) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await submitQuizAction({ lessonSlug, answers });
        if (!result.ok) {
          setError(result.reason);
          return;
        }
        let status: Outcome["status"] = result.status;
        if (result.status === "saved-cloud" && result.attempt) {
          record(result.attempt);
        } else if (result.status === "saved-device") {
          const stored = record({ id: randomId(), lessonSlug, score: result.score, completedAt: new Date().toISOString() });
          if (!stored) status = "device-error";
        }
        setOutcome({ score: result.score, results: result.results, status });
      } catch {
        setError("network");
      }
    });
  }

  function retry() {
    setAnswers(questions.map(() => null));
    setOutcome(null);
    setError(null);
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        {t("intro", { passing: PASSING_SCORE })}
        {previousBest !== null ? ` ${t("previousBest", { score: previousBest })}` : ""}
      </p>
      <ol className="space-y-4">
        {questions.map((question, qi) => {
          const chosen = answers[qi];
          const result = outcome?.results[qi];
          return (
            <li key={question.question} className="rounded-md border border-line bg-raised p-4">
              <fieldset disabled={Boolean(outcome) || pending}>
                <legend className="text-sm font-medium text-fg">
                  <span className="mr-2 font-mono text-xs text-subtle">Q{qi + 1}</span>
                  {question.question}
                </legend>
                <div className="mt-3 space-y-2">
                  {question.options.map((option, oi) => {
                    const isAnswer = result && oi === result.correctIndex;
                    const isWrongPick = result && chosen === oi && !result.correct;
                    return (
                      <label
                        key={option}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm",
                          isAnswer
                            ? "border-success bg-success-soft text-fg"
                            : isWrongPick
                              ? "border-danger bg-danger-soft text-fg"
                              : chosen === oi
                                ? "border-accent bg-accent-soft text-fg"
                                : "border-line text-muted hover:border-line-strong",
                        )}
                      >
                        <input
                          type="radio"
                          name={`${lessonSlug}-q${qi}`}
                          className="accent-[var(--accent)]"
                          checked={chosen === oi}
                          onChange={() => setAnswers((prev) => prev.map((value, i) => (i === qi ? oi : value)))}
                        />
                        <span className="flex-1">{option}</span>
                        {isAnswer ? <CheckCircle2 aria-label={t("correct")} className="h-4 w-4 text-success" /> : null}
                        {isWrongPick ? <XCircle aria-label={t("incorrect")} className="h-4 w-4 text-danger" /> : null}
                      </label>
                    );
                  })}
                </div>
                {result ? (
                  <p className={cn("mt-3 text-sm leading-relaxed", result.correct ? "text-success" : "text-fg")}>
                    <strong className="font-semibold">{result.correct ? t("correct") : t("incorrect")}.</strong>{" "}
                    <span className="text-muted">{result.explanation}</span>
                  </p>
                ) : null}
              </fieldset>
            </li>
          );
        })}
      </ol>

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {t(`errors.${error}`)}
        </p>
      ) : null}

      {outcome ? (
        <div role="status" className="space-y-2 rounded-md border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="numeric text-lg font-semibold text-fg">
              {t("score", { score: outcome.score })}
            </p>
            <StatusBadge tone={isPassing(outcome.score) ? "success" : "warning"}>
              {isPassing(outcome.score) ? t("passed") : t("notPassed")}
            </StatusBadge>
          </div>
          <p className="text-xs text-muted">
            {t(`saveStatus.${outcome.status}`)}{" "}
            {outcome.status === "not-saved-signed-out" ? (
              <Link href={`/login?next=/lessons/${lessonSlug}`} className="text-accent underline-offset-4 hover:underline">
                {t("signIn")}
              </Link>
            ) : null}
          </p>
          <Button variant="secondary" size="sm" onClick={retry}>
            {t("tryAgain")}
          </Button>
        </div>
      ) : (
        <Button variant="primary" disabled={!answeredAll || pending} onClick={submit}>
          {pending ? t("checking") : t("checkAnswers")}
        </Button>
      )}
    </div>
  );
}
