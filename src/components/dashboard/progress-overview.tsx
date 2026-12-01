"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight, Gauge, LogIn } from "lucide-react";
import { useProgress } from "@/components/learning/progress-provider";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { LessonRef } from "@/features/curriculum/catalog";
import { summarizeProgress } from "@/features/progress/rules";

function Metric({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-md border border-line bg-raised p-3">
      <p className="font-mono text-[11px] uppercase tracking-wider text-subtle">{label}</p>
      <p className="numeric mt-1 text-xl font-semibold text-fg">{value}</p>
      {detail ? <p className="mt-0.5 text-xs text-muted">{detail}</p> : null}
    </div>
  );
}

function LessonLink({ refItem, eyebrow, cta }: { refItem: LessonRef; eyebrow: string; cta: string }) {
  const locale = useLocale();
  return (
    <Link href={`/lessons/${refItem.slug}`} className="group flex min-w-0 items-center gap-3 rounded-md border border-line bg-raised p-3 hover:border-line-strong">
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[11px] uppercase tracking-wider text-subtle">{eyebrow}</p>
        <p className="mt-1 truncate text-sm font-medium text-fg">
          <span className="mr-1.5 font-mono text-xs text-accent">{refItem.trackCode}</span>
          {refItem.title[locale]}
        </p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1 text-xs text-accent">
        {cta}
        <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}

/** Overall progress from recorded lesson progress (cloud or device). No data, no numbers. */
export function ProgressOverview({ lessons, modules }: { lessons: LessonRef[]; modules: Record<string, string[]> }) {
  const t = useTranslations("dashboard.overall");
  const { records, ready, mode, loadFailed } = useProgress();

  if (mode === "signed-out") {
    return (
      <EmptyState
        icon={LogIn}
        title={t("signInTitle")}
        description={t("signInBody")}
        action={
          <Link href="/login" className={buttonClasses("primary", "sm")}>
            {t("signIn")}
          </Link>
        }
      />
    );
  }
  if (!ready) return <div className="h-24 animate-pulse rounded-md bg-raised" aria-busy="true" />;

  const summary = summarizeProgress(records, lessons, modules);
  const first = lessons[0];

  if (summary.startedLessons === 0) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <EmptyState
          icon={Gauge}
          title={t("emptyTitle")}
          description={loadFailed ? t("loadFailed") : t("emptyBody")}
        />
        {first ? <LessonLink refItem={first} eyebrow={t("recommendedStart")} cta={t("start")} /> : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {loadFailed ? <p className="text-xs text-warning">{t("loadFailed")}</p> : null}
      <div className="flex items-center gap-3">
        <ProgressBar value={summary.overallPercent} label={t("overallLabel")} className="flex-1" />
        <span className="numeric font-mono text-xs text-muted">{summary.overallPercent}%</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Metric label={t("lessons")} value={`${summary.completedLessons}/${summary.totalLessons}`} detail={t("lessonsDetail")} />
        <Metric label={t("modules")} value={`${summary.completedModules}/${summary.totalModules}`} detail={t("modulesDetail")} />
        <Metric label={t("started")} value={String(summary.startedLessons)} detail={t("startedDetail")} />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {summary.current ? (
          <LessonLink refItem={summary.current.ref} eyebrow={t("currentLesson", { percent: summary.current.record.completionPercent })} cta={t("continue")} />
        ) : null}
        {summary.next && summary.next.slug !== summary.current?.ref.slug ? (
          <LessonLink refItem={summary.next} eyebrow={t("nextLesson")} cta={t("start")} />
        ) : null}
        {!summary.next ? <p className="text-sm text-success">{t("allDone")}</p> : null}
      </div>
    </div>
  );
}
