"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight, ClipboardCheck, LineChart, LogIn } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { summarizeAttempts } from "@/features/assessments/scoring";
import { PASSING_SCORE } from "@/features/assessments/types";
import type { LessonRef } from "@/features/curriculum/catalog";
import type { LocalizedText } from "@/types/content";
import { useAttempts } from "./attempts-provider";
import { ScoreHistoryChart } from "./score-history-chart";

interface TrackGroup {
  slug: string;
  code: string;
  title: LocalizedText;
}

function Stat({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-md border border-line bg-surface p-4">
      <p className="font-mono text-[11px] uppercase tracking-wider text-subtle">{label}</p>
      <p className="numeric mt-1 text-2xl font-semibold text-fg">{value}</p>
      {detail ? <p className="mt-0.5 text-xs text-muted">{detail}</p> : null}
    </div>
  );
}

export function AssessmentsOverview({
  lessons,
  tracks,
  questionCounts,
}: {
  lessons: LessonRef[];
  tracks: TrackGroup[];
  questionCounts: Record<string, number>;
}) {
  const t = useTranslations("assessments");
  const locale = useLocale();
  const { attempts, ready, mode, loadFailed } = useAttempts();
  const summary = summarizeAttempts(attempts, lessons);
  const dateFormat = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });
  const titles = new Map(lessons.map((l) => [l.slug, l.title[locale]]));

  if (!ready) return <div className="h-40 animate-pulse rounded-lg bg-raised" aria-busy="true" />;

  return (
    <div className="space-y-5">
      {mode === "signed-out" ? (
        <EmptyState
          icon={LogIn}
          title={t("signInTitle")}
          description={t("signInBody")}
          action={
            <Link href="/login?next=/assessments" className={buttonClasses("primary", "sm")}>
              {t("signIn")}
            </Link>
          }
        />
      ) : null}
      {loadFailed ? <p className="text-xs text-warning">{t("loadFailed")}</p> : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t("stats.passed")} value={`${summary.passedQuizzes}/${summary.totalQuizzes}`} detail={t("stats.passedDetail", { score: PASSING_SCORE })} />
        <Stat label={t("stats.average")} value={summary.averageBest === null ? "—" : `${summary.averageBest}%`} detail={t("stats.averageDetail")} />
        <Stat label={t("stats.attempts")} value={String(summary.totalAttempts)} detail={t("stats.attemptsDetail", { count: summary.attemptedQuizzes })} />
      </div>

      <Panel aria-labelledby="history-title">
        <PanelHeader code="HIST" title={<span id="history-title">{t("chart.title")}</span>} description={t("chart.description")} />
        <PanelBody>
          {summary.timeline.length >= 2 ? (
            <ScoreHistoryChart timeline={summary.timeline} lessons={lessons} />
          ) : (
            <EmptyState icon={LineChart} title={t("chart.emptyTitle")} description={t("chart.emptyBody")} />
          )}
        </PanelBody>
      </Panel>

      <Panel aria-labelledby="bank-title">
        <PanelHeader code="BANK" title={<span id="bank-title">{t("bank.title")}</span>} description={t("bank.description", { quizzes: lessons.length, questions: Object.values(questionCounts).reduce((a, b) => a + b, 0) })} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">{t("bank.title")}</caption>
            <thead className="border-b border-line text-xs text-subtle">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">{t("bank.lesson")}</th>
                <th scope="col" className="px-3 py-2 font-medium">{t("bank.questions")}</th>
                <th scope="col" className="px-3 py-2 font-medium">{t("bank.best")}</th>
                <th scope="col" className="px-3 py-2 font-medium">{t("bank.attempts")}</th>
                <th scope="col" className="px-3 py-2 font-medium">{t("bank.status")}</th>
                <th scope="col" className="px-4 py-2"><span className="sr-only">{t("bank.open")}</span></th>
              </tr>
            </thead>
            {tracks.map((track) => {
              const rows = summary.perLesson.filter((p) => p.ref.trackSlug === track.slug);
              if (rows.length === 0) return null;
              return (
                <tbody key={track.slug} className="divide-y divide-line border-b border-line">
                  <tr className="bg-raised">
                    <th scope="rowgroup" colSpan={6} className="px-4 py-1.5 text-xs font-medium text-muted">
                      <span className="mr-2 font-mono text-accent">{track.code}</span>
                      {track.title[locale]}
                    </th>
                  </tr>
                  {rows.map((row) => (
                    <tr key={row.ref.slug}>
                      <th scope="row" className="px-4 py-2.5 font-normal text-fg">{row.ref.title[locale]}</th>
                      <td className="numeric px-3 py-2.5 font-mono text-xs text-muted">{questionCounts[row.ref.slug] ?? 0}</td>
                      <td className="numeric px-3 py-2.5 font-mono text-xs text-fg">{row.best === null ? "—" : `${row.best}%`}</td>
                      <td className="numeric px-3 py-2.5 font-mono text-xs text-muted">{row.attempts}</td>
                      <td className="px-3 py-2.5">
                        {row.best === null ? (
                          <StatusBadge tone="neutral">{t("bank.notAttempted")}</StatusBadge>
                        ) : row.passed ? (
                          <StatusBadge tone="success">{t("bank.passed")}</StatusBadge>
                        ) : (
                          <StatusBadge tone="warning">{t("bank.notPassed")}</StatusBadge>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Link href={`/lessons/${row.ref.slug}#section-check`} className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-accent underline-offset-4 hover:underline">
                          {row.attempts ? t("bank.retake") : t("bank.take")}
                          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              );
            })}
          </table>
        </div>
      </Panel>

      <Panel aria-labelledby="recent-title">
        <PanelHeader code="LOG" title={<span id="recent-title">{t("recent.title")}</span>} />
        {summary.recent.length === 0 ? (
          <PanelBody>
            <EmptyState icon={ClipboardCheck} title={t("recent.emptyTitle")} description={t("recent.emptyBody")} />
          </PanelBody>
        ) : (
          <ul className="divide-y divide-line">
            {summary.recent.slice(0, 10).map((attempt) => (
              <li key={attempt.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate text-fg">{titles.get(attempt.lessonSlug)}</span>
                <span className="numeric hidden font-mono text-xs text-subtle sm:inline">{dateFormat.format(new Date(attempt.completedAt))}</span>
                <span className="numeric w-12 text-right font-mono text-xs text-fg">{attempt.score}%</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
