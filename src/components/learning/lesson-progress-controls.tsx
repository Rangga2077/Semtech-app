"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, CornerDownRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { readingPercent } from "@/features/progress/rules";
import { lessonSections, sectionAnchor, type LessonSection } from "@/features/curriculum/types";
import { useProgress } from "./progress-provider";
import { SaveStatus } from "./save-status";

/**
 * Watches which lesson sections have been reached and records reading
 * progress (furthest section, capped below 100 %) plus the last position.
 */
export function LessonReadingTracker({ lessonSlug }: { lessonSlug: string }) {
  const { saveProgress, ready, mode } = useProgress();
  const furthest = useRef(-1);

  useEffect(() => {
    if (!ready || mode === "signed-out") return;
    const elements = lessonSections
      .map((section) => document.getElementById(sectionAnchor(section)))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const section = entry.target.getAttribute("data-section") as LessonSection | null;
          if (!section) continue;
          const index = lessonSections.indexOf(section);
          if (index > furthest.current) furthest.current = index;
          saveProgress(lessonSlug, {
            completionPercent: readingPercent(furthest.current, lessonSections.length),
            lastPosition: section,
          });
        }
      },
      // A section counts as reached when its top passes the upper third of the viewport.
      { rootMargin: "0px 0px -66% 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [lessonSlug, ready, mode, saveProgress]);

  return null;
}

/** Progress, save state and "resume" at the top of a lesson. */
export function LessonProgressHeader({ lessonSlug }: { lessonSlug: string }) {
  const t = useTranslations("lesson");
  const { records, mode } = useProgress();
  const record = records[lessonSlug];
  const percent = record?.completionPercent ?? 0;
  const resumeTo = record && record.status !== "completed" ? (record.lastPosition as LessonSection | null) : null;

  return (
    <div className="space-y-2 rounded-md border border-line bg-surface p-3">
      {mode !== "signed-out" ? (
        <div className="flex items-center gap-3">
          <ProgressBar value={percent} label={t("progressLabel")} className="flex-1" />
          <span className="numeric font-mono text-xs text-muted">{percent}%</span>
          {record?.status === "completed" ? (
            <span className="inline-flex items-center gap-1 text-xs text-success">
              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
              {t("completed")}
            </span>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SaveStatus lessonSlug={lessonSlug} />
        {resumeTo && resumeTo !== "introduction" ? (
          <a href={`#${sectionAnchor(resumeTo)}`} className="inline-flex items-center gap-1 text-xs text-accent underline-offset-4 hover:underline">
            <CornerDownRight aria-hidden="true" className="h-3.5 w-3.5" />
            {t("resume")}
          </a>
        ) : null}
      </div>
    </div>
  );
}

/** Explicit completion at the end of the lesson. */
export function MarkCompleteButton({ lessonSlug }: { lessonSlug: string }) {
  const t = useTranslations("lesson");
  const { records, saveProgress, mode, ready } = useProgress();
  const done = records[lessonSlug]?.status === "completed";

  if (mode === "signed-out") return <SaveStatus lessonSlug={lessonSlug} />;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant={done ? "secondary" : "primary"}
        disabled={done || !ready}
        onClick={() => saveProgress(lessonSlug, { markComplete: true, lastPosition: "summary" }, { immediate: true })}
      >
        <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
        {done ? t("completed") : t("markComplete")}
      </Button>
      <SaveStatus lessonSlug={lessonSlug} />
    </div>
  );
}
