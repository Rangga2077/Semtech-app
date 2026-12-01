import { Suspense } from "react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { ProjectsPanel, QuizPanel, RecentNotesPanel } from "@/components/dashboard/activity-panels";
import { CurriculumMapPanel } from "@/components/dashboard/curriculum-map-panel";
import { ProgressOverviewPanel } from "@/components/dashboard/progress-overview-panel";
import { SystemStatusPanel, SystemStatusPanelSkeleton } from "@/components/dashboard/system-status-panel";
import { WeeklyPlanPanel } from "@/components/dashboard/weekly-plan-panel";
import { getLearnerSnapshot } from "@/features/progress/learner-snapshot";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard");
  return { title: t("title") };
}

export default async function DashboardPage() {
  const t = await getTranslations("dashboard");
  const format = await getFormatter();
  const snapshot = await getLearnerSnapshot();
  const now = new Date();

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
          <p className="mt-0.5 text-sm text-muted">{t("subtitle")}</p>
        </div>
        <p className="numeric font-mono text-xs text-subtle">
          {format.dateTime(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <ProgressOverviewPanel />
          <CurriculumMapPanel />
        </div>
        <div className="space-y-5 lg:col-span-4">
          <Suspense fallback={<SystemStatusPanelSkeleton />}>
            <SystemStatusPanel />
          </Suspense>
          <WeeklyPlanPanel snapshot={snapshot} now={now} />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <ProjectsPanel snapshot={snapshot} />
        <QuizPanel />
        <RecentNotesPanel snapshot={snapshot} />
      </div>
    </div>
  );
}
