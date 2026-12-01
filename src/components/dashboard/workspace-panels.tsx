"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { NotebookPen } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ProjectStatusBadge } from "@/components/workspace/project-workspace";
import { useToday } from "@/components/workspace/use-today";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { projects } from "@/data/projects/projects";
import { effectivePlan, summarizeWeek, upcomingSessions, weekStart } from "@/features/workspace/schedule";
import { cn } from "@/lib/utils/cn";
import { formatMinutes } from "@/lib/utils/format";

function Skeleton() {
  return <div className="h-24 animate-pulse rounded-md bg-raised" aria-busy="true" />;
}

/** This week: study time against the goal and the next planned sessions. Only recorded sessions count. */
export function WeeklyPanel() {
  const t = useTranslations();
  const now = useToday();
  const { mode, ready, data } = useWorkspace();
  const units = { hour: t("units.hour"), minute: t("units.minute") };
  const plan = effectivePlan(data.plan);
  const week = now ? summarizeWeek(plan, data.sessions, weekStart(now.today), now.timeZone) : null;
  const upcoming = week && now ? upcomingSessions(week, now.today).slice(0, 3) : [];

  return (
    <Panel aria-labelledby="weekly-title">
      <PanelHeader
        code="WK"
        title={<span id="weekly-title">{t("dashboard.weekly.title")}</span>}
        description={
          <>
            {t("dashboard.weekly.target")}: <span className="numeric text-fg">{formatMinutes(plan.goalMinutes, units)}</span>
          </>
        }
        action={
          <Link href="/schedule" className="text-xs text-accent hover:underline">
            {t("dashboard.weekly.open")}
          </Link>
        }
      />
      <PanelBody className="space-y-3">
        {mode === "signed-out" ? (
          <p className="text-sm text-muted">{t("dashboard.weekly.signedOut")}</p>
        ) : !ready || !week ? (
          <Skeleton />
        ) : (
          <>
            <ProgressBar value={week.percent} label={t("dashboard.weekly.studyTime")} />
            <p className="text-sm text-fg">
              <span className="numeric font-semibold">{formatMinutes(week.loggedMinutes, units)}</span>{" "}
              <span className="text-muted">{t("dashboard.weekly.ofGoal", { goal: formatMinutes(week.goalMinutes, units) })}</span>
            </p>
            {week.loggedMinutes === 0 ? <p className="text-xs text-muted">{t("dashboard.weekly.noSessions")}</p> : null}
            <div>
              <p className="text-xs uppercase tracking-wider text-subtle">{t("dashboard.weekly.upcoming")}</p>
              {upcoming.length === 0 ? (
                <p className="mt-1 text-sm text-muted">{t("dashboard.weekly.nothingLeft")}</p>
              ) : (
                <ul className="mt-1 divide-y divide-line">
                  {upcoming.map((u, i) => (
                    <li key={`${u.date}-${i}`} className={cn("flex items-center gap-3 py-1.5 text-sm", u.date === now?.today && "font-medium")}>
                      <span className={cn("w-10 font-mono text-xs", u.date === now?.today ? "text-accent" : "text-subtle")}>
                        {u.date === now?.today ? t("dashboard.today") : t(`schedule.days.${u.day}`)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-fg">{t(`schedule.focus.${u.session.focus}`)}</span>
                      <span className="numeric font-mono text-xs text-muted">{formatMinutes(u.session.minutes, units)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="text-xs text-muted">{t("dashboard.weekly.missedDays")}</p>
          </>
        )}
      </PanelBody>
    </Panel>
  );
}

export function ProjectsPanel() {
  const t = useTranslations("dashboard.projects");
  const locale = useLocale() === "id" ? "id" : "en";
  return (
    <Panel aria-labelledby="projects-title">
      <PanelHeader
        code="PRJ"
        title={<span id="projects-title">{t("title")}</span>}
        action={
          <Link href="/projects" className="text-xs text-accent hover:underline">
            {t("open")}
          </Link>
        }
      />
      <ul className="divide-y divide-line">
        {projects.map((project) => (
          <li key={project.slug}>
            <Link href={`/projects/${project.slug}`} className="flex items-start gap-3 px-4 py-2.5 hover:bg-raised">
              <span className="pt-0.5 font-mono text-xs text-subtle">{project.code}</span>
              {/* Title and status stacked: the panel is narrow in the three-column row. */}
              <span className="min-w-0 flex-1 space-y-1">
                <span className="block truncate text-sm text-fg">{project.title[locale]}</span>
                <span className="block">
                  <ProjectStatusBadge slug={project.slug} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function RecentNotesPanel() {
  const t = useTranslations("dashboard.notes");
  const { mode, ready, data } = useWorkspace();
  const recent = [...data.notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  return (
    <Panel aria-labelledby="notes-title">
      <PanelHeader
        code="NB"
        title={<span id="notes-title">{t("title")}</span>}
        action={
          mode === "signed-out" ? null : (
            <Link href="/notebook?new=1" className="text-xs text-accent hover:underline">
              {t("new")}
            </Link>
          )
        }
      />
      <PanelBody>
        {mode === "signed-out" ? (
          <p className="text-sm text-muted">{t("signedOut")}</p>
        ) : !ready ? (
          <Skeleton />
        ) : recent.length === 0 ? (
          <EmptyState icon={NotebookPen} title={t("emptyTitle")} description={t("emptyBody")} />
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((note) => (
              <li key={note.id}>
                <Link href={`/notebook?note=${note.id}`} className="flex items-baseline gap-3 py-1.5 hover:text-accent">
                  <span className="min-w-0 flex-1 truncate text-sm text-fg">{note.title}</span>
                  <span className="numeric font-mono text-[11px] text-subtle">{note.updatedAt.slice(0, 10)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PanelBody>
    </Panel>
  );
}
