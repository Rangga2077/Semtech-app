"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ListChecks } from "lucide-react";
import { useAttempts } from "@/components/assessments/attempts-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { summarizeAttempts } from "@/features/assessments/scoring";
import type { LessonRef } from "@/features/curriculum/catalog";

/** Quiz performance from recorded attempts only. */
export function QuizSummary({ lessons }: { lessons: LessonRef[] }) {
  const t = useTranslations("dashboard.quizzes");
  const locale = useLocale();
  const { attempts, ready, mode } = useAttempts();
  if (!ready) return <div className="h-20 animate-pulse rounded-md bg-raised" aria-busy="true" />;

  const summary = summarizeAttempts(attempts, lessons);
  if (summary.totalAttempts === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title={t("emptyTitle")}
        description={mode === "signed-out" ? t("signedOutBody") : t("emptyBody")}
      />
    );
  }

  const titles = new Map(lessons.map((l) => [l.slug, l.title[locale]]));
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-md border border-line bg-raised p-3">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-subtle">{t("passed")}</dt>
          <dd className="numeric mt-1 text-lg font-semibold text-fg">{`${summary.passedQuizzes}/${summary.totalQuizzes}`}</dd>
        </div>
        <div className="rounded-md border border-line bg-raised p-3">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-subtle">{t("averageBest")}</dt>
          <dd className="numeric mt-1 text-lg font-semibold text-fg">{summary.averageBest === null ? "—" : `${summary.averageBest}%`}</dd>
        </div>
      </dl>
      <ul className="space-y-1.5">
        {summary.recent.slice(0, 3).map((a) => (
          <li key={a.id} className="flex items-center gap-2 text-xs">
            <span className="min-w-0 flex-1 truncate text-muted">{titles.get(a.lessonSlug)}</span>
            <span className="numeric font-mono text-fg">{a.score}%</span>
          </li>
        ))}
      </ul>
      <Link href="/assessments" className="inline-block text-xs text-accent underline-offset-4 hover:underline">
        {t("viewAll")}
      </Link>
    </div>
  );
}
