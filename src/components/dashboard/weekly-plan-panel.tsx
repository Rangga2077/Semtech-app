import { getTimeZone, getTranslations } from "next-intl/server";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { defaultWeeklyPlan, weekdayOf, weeklyPlanMinutes } from "@/data/schedule/default-plan";
import type { LearnerSnapshot } from "@/features/progress/learner-snapshot";
import { cn } from "@/lib/utils/cn";
import { formatMinutes } from "@/lib/utils/format";

export async function WeeklyPlanPanel({ snapshot, now }: { snapshot: LearnerSnapshot; now: Date }) {
  const t = await getTranslations();
  const timeZone = await getTimeZone();
  const today = weekdayOf(now, timeZone);
  const units = { hour: t("units.hour"), minute: t("units.minute") };
  const target = weeklyPlanMinutes(defaultWeeklyPlan);

  return (
    <Panel aria-labelledby="weekly-title">
      <PanelHeader
        code="WK"
        title={<span id="weekly-title">{t("dashboard.weekly.title")}</span>}
        description={
          <>
            {t("dashboard.weekly.target")}: <span className="numeric text-fg">{formatMinutes(target, units)}</span>
          </>
        }
      />
      <ul className="divide-y divide-line">
        {defaultWeeklyPlan.map((session) => {
          const isToday = session.day === today;
          return (
            <li
              key={session.day}
              aria-current={isToday ? "date" : undefined}
              className={cn("flex items-center gap-3 px-4 py-2 text-sm", isToday && "bg-accent-soft")}
            >
              <span className={cn("w-10 font-mono text-xs", isToday ? "font-semibold text-accent" : "text-subtle")}>
                {t(`schedule.days.${session.day}`)}
              </span>
              <span className="min-w-0 flex-1 truncate text-fg">{t(`schedule.focus.${session.focus}`)}</span>
              {isToday ? (
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent">{t("dashboard.today")}</span>
              ) : null}
              <span className="numeric font-mono text-xs text-muted">{formatMinutes(session.minutes, units)}</span>
            </li>
          );
        })}
      </ul>
      <PanelBody className="space-y-1 border-t border-line text-xs text-muted">
        {snapshot.minutesThisWeek === 0 ? <p>{t("dashboard.weekly.noSessions")}</p> : null}
        <p>{t("dashboard.weekly.missedDays")}</p>
      </PanelBody>
    </Panel>
  );
}
