"use client";

import { useTranslations } from "next-intl";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { useProgress } from "./progress-provider";

/** Completed / total for a set of lessons, from the learner's recorded progress. */
export function LessonSetProgress({ lessonSlugs, label }: { lessonSlugs: string[]; label: string }) {
  const t = useTranslations("tracks");
  const { records, ready, mode } = useProgress();
  if (lessonSlugs.length === 0 || mode === "signed-out" || !ready) return null;
  const completed = lessonSlugs.filter((slug) => records[slug]?.status === "completed").length;
  const percent = Math.round(lessonSlugs.reduce((sum, slug) => sum + (records[slug]?.completionPercent ?? 0), 0) / lessonSlugs.length);
  return (
    <div className="flex items-center gap-3">
      <ProgressBar value={percent} label={label} className="flex-1" />
      <span className="numeric shrink-0 font-mono text-[11px] text-muted">
        {t("completedOf", { completed, total: lessonSlugs.length })}
      </span>
    </div>
  );
}

export function LessonStatusPill({ lessonSlug }: { lessonSlug: string }) {
  const t = useTranslations("progress.status");
  const { records, ready, mode } = useProgress();
  if (!ready || mode === "signed-out") return null;
  const record = records[lessonSlug];
  if (!record) return <StatusBadge tone="neutral">{t("not_started")}</StatusBadge>;
  if (record.status === "completed") return <StatusBadge tone="success">{t("completed")}</StatusBadge>;
  return <StatusBadge tone="info">{`${record.completionPercent}%`}</StatusBadge>;
}
