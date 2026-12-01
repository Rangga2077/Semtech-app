"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronLeft, ChevronRight, Plus, RotateCcw, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { ProgressBar } from "@/components/ui/progress-bar";
import { weekdays, type PlannedSession } from "@/data/schedule/default-plan";
import { addDays, defaultPlan, effectivePlan, noonOn, summarizeWeek, weekStart, weeklyHistory } from "@/features/workspace/schedule";
import { ACTIVITIES, LIMITS, STUDY_FOCUSES, type Activity, type MutationFailure, type StudyPlan } from "@/features/workspace/types";
import { cn } from "@/lib/utils/cn";
import { formatMinutes } from "@/lib/utils/format";
import { FailureMessage, SignInNotice } from "./shared";
import { useToday } from "./use-today";
import { useWorkspace } from "./workspace-provider";

const inputClass = "h-9 w-full min-w-0 rounded-md border border-line-strong bg-sunken px-2 text-sm text-fg";

export function StudySchedule() {
  const t = useTranslations("scheduler");
  const tAll = useTranslations();
  const locale = useLocale();
  const now = useToday();
  const { mode, ready, data, store } = useWorkspace();
  const [offset, setOffset] = useState(0);
  const [failure, setFailure] = useState<MutationFailure | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  if (mode === "signed-out") return <SignInNotice next="/schedule" title={t("signInTitle")} body={t("signInBody")} />;
  if (!ready || !now) return <div className="h-64 animate-pulse rounded-lg bg-raised" aria-busy="true" />;

  const plan = effectivePlan(data.plan);
  const start = addDays(weekStart(now.today), offset * 7);
  const week = summarizeWeek(plan, data.sessions, start, now.timeZone);
  const units = { hour: tAll("units.hour"), minute: tAll("units.minute") };
  const fmt = (m: number) => formatMinutes(m, units);
  const dayFormat = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const showDate = (date: string) => dayFormat.format(new Date(`${date}T12:00:00Z`));
  const activityLabel = (a: Activity) => (a === "other" ? t("other") : tAll(`schedule.focus.${a}`));

  async function run(key: string, op: () => Promise<{ ok: boolean; reason?: MutationFailure }>) {
    setBusy(key);
    setFailure(null);
    const result = await op();
    if (!result.ok) setFailure(result.reason ?? "unavailable");
    setBusy(null);
  }

  const markDone = (date: string, session: PlannedSession, key: string) =>
    run(key, () => store.logSession({ startedAt: noonOn(date, new Date(), now.timeZone), minutes: session.minutes, activity: session.focus, note: "" }));

  const history = weeklyHistory(data.sessions, now.today, now.timeZone, 8);
  const historyMax = Math.max(plan.goalMinutes, ...history.map((h) => h.minutes), 1);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div className="min-w-0 space-y-5">
        <Panel aria-labelledby="week-title">
          <PanelHeader
            code="WK"
            title={<span id="week-title">{offset === 0 ? t("thisWeek") : t("weekOf", { date: showDate(start) })}</span>}
            action={
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={t("previousWeek")} onClick={() => setOffset((o) => o - 1)}>
                  <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={t("nextWeek")} disabled={offset >= 0} onClick={() => setOffset((o) => o + 1)}>
                  <ChevronRight aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>
            }
          />
          <PanelBody className="space-y-2 border-b border-line">
            <ProgressBar value={week.percent} label={t("progressLabel")} />
            <p className="text-sm text-fg">
              <span className="numeric font-semibold">{fmt(week.loggedMinutes)}</span>{" "}
              <span className="text-muted">{t("ofGoal", { goal: fmt(week.goalMinutes) })}</span>
            </p>
            <p className="text-xs text-muted">{week.loggedMinutes >= week.goalMinutes && week.goalMinutes > 0 ? t("goalReached") : t("noPunish")}</p>
          </PanelBody>
          <ul className="divide-y divide-line">
            {week.days.map((day) => {
              const isToday = day.date === now.today;
              const future = day.date > now.today;
              return (
                <li key={day.date} aria-current={isToday ? "date" : undefined} className={cn("space-y-2 px-4 py-3", isToday && "bg-accent-soft")}>
                  <div className="flex items-baseline gap-2">
                    <span className={cn("w-10 font-mono text-xs font-semibold", isToday ? "text-accent" : "text-subtle")}>{tAll(`schedule.days.${day.day}`)}</span>
                    <span className="text-xs text-subtle">{showDate(day.date)}</span>
                    {isToday ? <span className="font-mono text-[10px] uppercase tracking-wider text-accent">{tAll("dashboard.today")}</span> : null}
                    {day.loggedMinutes > 0 ? <span className="numeric ml-auto font-mono text-xs text-fg">{fmt(day.loggedMinutes)}</span> : null}
                  </div>
                  {day.planned.length ? (
                    <ul className="flex flex-wrap gap-2">
                      {day.planned.map((p, i) => {
                        const key = `${day.date}-${i}`;
                        const doneFlag = day.plannedDone[i];
                        return (
                          <li key={key} className={cn("flex items-center gap-2 rounded-md border px-2 py-1 text-xs", doneFlag ? "border-success/40 bg-success-soft text-fg" : "border-line bg-surface text-fg")}>
                            {doneFlag ? <Check aria-hidden="true" className="h-3.5 w-3.5 text-success" /> : null}
                            <span>
                              {tAll(`schedule.focus.${p.focus}`)} · {fmt(p.minutes)}
                            </span>
                            {doneFlag ? (
                              <span className="sr-only">{t("done")}</span>
                            ) : future ? null : (
                              <button type="button" disabled={busy !== null} onClick={() => void markDone(day.date, p, key)} className="rounded-sm text-accent hover:underline disabled:opacity-50">
                                {t("markDone")}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                  {day.sessions.length ? (
                    <ul className="space-y-1">
                      {day.sessions.map((s) => (
                        <li key={s.id} className="flex items-center gap-2 text-xs text-muted">
                          <span className="numeric font-mono text-fg">{fmt(s.minutes)}</span>
                          <span>{activityLabel(s.activity)}</span>
                          {s.note ? <span className="truncate">· {s.note}</span> : null}
                          <button
                            type="button"
                            aria-label={t("removeSession")}
                            disabled={busy !== null}
                            onClick={() => void run(s.id, () => store.deleteSession(s.id))}
                            className="ml-auto rounded-sm p-1 text-subtle hover:text-danger disabled:opacity-50"
                          >
                            <X aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Panel>
        <FailureMessage reason={failure} />

        <Panel aria-labelledby="history-title">
          <PanelHeader code="HIST" title={<span id="history-title">{t("historyTitle")}</span>} description={t("historyHint", { goal: fmt(plan.goalMinutes) })} />
          <PanelBody>
            <ul className="space-y-1.5">
              {history.map((h) => (
                <li key={h.start} className="grid grid-cols-[4.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-xs">
                  <span className="text-subtle">{showDate(h.start)}</span>
                  <span className="relative h-3 rounded-sm bg-raised" aria-hidden="true">
                    <span className="absolute inset-y-0 left-0 rounded-sm bg-[var(--chart-1)]" style={{ width: `${(h.minutes / historyMax) * 100}%` }} />
                    <span className="absolute inset-y-[-2px] w-px bg-fg" style={{ left: `${(plan.goalMinutes / historyMax) * 100}%` }} />
                  </span>
                  <span className="numeric text-right font-mono text-fg">{h.minutes ? fmt(h.minutes) : "—"}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-subtle">{t("historyLegend")}</p>
          </PanelBody>
        </Panel>
      </div>

      <div className="min-w-0 space-y-5">
        <LogSessionForm today={now.today} timeZone={now.timeZone} />
        <PlanEditor key={JSON.stringify(plan)} plan={plan} />
        <p className="text-xs leading-relaxed text-subtle">{mode === "cloud" ? t("storageCloud") : t("storageDevice")}</p>
      </div>
    </div>
  );
}

function LogSessionForm({ today, timeZone }: { today: string; timeZone: string }) {
  const t = useTranslations("scheduler");
  const tAll = useTranslations();
  const { store } = useWorkspace();
  const [date, setDate] = useState(today);
  const [minutes, setMinutes] = useState(45);
  const [activity, setActivity] = useState<Activity>("theory");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<MutationFailure | null>(null);
  const [logged, setLogged] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFailure(null);
    setLogged(false);
    const result = await store.logSession({ startedAt: noonOn(date, new Date(), timeZone), minutes, activity, note });
    setBusy(false);
    if (result.ok) {
      setLogged(true);
      setNote("");
    } else setFailure(result.reason);
  }

  return (
    <Panel aria-labelledby="log-title">
      <PanelHeader code="LOG" title={<span id="log-title">{t("logTitle")}</span>} />
      <PanelBody>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1 text-xs text-muted">
              <span>{t("date")}</span>
              <input type="date" required value={date} max={today} onChange={(e) => setDate(e.target.value)} className={inputClass} />
            </label>
            <label className="space-y-1 text-xs text-muted">
              <span>{t("minutes")}</span>
              <input type="number" required min={1} max={LIMITS.sessionMinutes} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className={inputClass} />
            </label>
          </div>
          <label className="block space-y-1 text-xs text-muted">
            <span>{t("activity")}</span>
            <select value={activity} onChange={(e) => setActivity(e.target.value as Activity)} className={inputClass}>
              {ACTIVITIES.map((a) => (
                <option key={a} value={a}>
                  {a === "other" ? t("other") : tAll(`schedule.focus.${a}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-xs text-muted">
            <span>{t("note")}</span>
            <input value={note} maxLength={LIMITS.sessionNote} onChange={(e) => setNote(e.target.value)} placeholder={t("notePlaceholder")} className={inputClass} />
          </label>
          <FailureMessage reason={failure} />
          <div className="flex items-center gap-3">
            <Button type="submit" variant="primary" size="sm" disabled={busy || !date || minutes < 1}>
              <Plus aria-hidden="true" className="h-3.5 w-3.5" />
              {t("logButton")}
            </Button>
            {logged ? <span className="text-xs text-success" role="status">{t("logged")}</span> : null}
          </div>
        </form>
      </PanelBody>
    </Panel>
  );
}

function PlanEditor({ plan }: { plan: StudyPlan }) {
  const t = useTranslations("scheduler");
  const tAll = useTranslations();
  const { store } = useWorkspace();
  const [goal, setGoal] = useState(plan.goalMinutes);
  const [sessions, setSessions] = useState<PlannedSession[]>(plan.sessions);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<MutationFailure | null>(null);
  const dirty = goal !== plan.goalMinutes || JSON.stringify(sessions) !== JSON.stringify(plan.sessions);
  const plannedTotal = sessions.reduce((n, s) => n + s.minutes, 0);
  const units = { hour: tAll("units.hour"), minute: tAll("units.minute") };

  const update = (index: number, patch: Partial<PlannedSession>) => setSessions((list) => list.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const ordered = (list: PlannedSession[]) => [...list].sort((a, b) => weekdays.indexOf(a.day) - weekdays.indexOf(b.day));

  async function save() {
    setBusy(true);
    setFailure(null);
    const result = await store.savePlan({ goalMinutes: goal, sessions: ordered(sessions) });
    setBusy(false);
    if (!result.ok) setFailure(result.reason);
  }

  return (
    <Panel aria-labelledby="plan-title">
      <PanelHeader code="PLAN" title={<span id="plan-title">{t("planTitle")}</span>} description={t("planHint")} />
      <PanelBody className="space-y-3">
        <label className="block space-y-1 text-xs text-muted">
          <span>{t("goal")}</span>
          <input type="number" min={0} max={LIMITS.goalMinutes} step={15} value={goal} onChange={(e) => setGoal(Number(e.target.value))} className={inputClass} />
          <span className="block text-subtle">{t("goalHint", { goal: formatMinutes(goal, units), planned: formatMinutes(plannedTotal, units) })}</span>
        </label>
        <ul className="space-y-2">
          {sessions.map((s, i) => (
            <li key={i} className="grid grid-cols-[4.5rem_minmax(0,1fr)_4.5rem_2rem] items-center gap-1.5">
              <select aria-label={t("day")} value={s.day} onChange={(e) => update(i, { day: e.target.value as PlannedSession["day"] })} className={inputClass}>
                {weekdays.map((d) => (
                  <option key={d} value={d}>{tAll(`schedule.days.${d}`)}</option>
                ))}
              </select>
              <select aria-label={t("activity")} value={s.focus} onChange={(e) => update(i, { focus: e.target.value as PlannedSession["focus"] })} className={inputClass}>
                {STUDY_FOCUSES.map((f) => (
                  <option key={f} value={f}>{tAll(`schedule.focus.${f}`)}</option>
                ))}
              </select>
              <input aria-label={t("minutes")} type="number" min={5} max={600} step={5} value={s.minutes} onChange={(e) => update(i, { minutes: Number(e.target.value) })} className={inputClass} />
              <button type="button" aria-label={t("removePlanned")} onClick={() => setSessions((list) => list.filter((_, j) => j !== i))} className="flex h-9 items-center justify-center rounded-md text-subtle hover:text-danger">
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" disabled={sessions.length >= LIMITS.planSessions} onClick={() => setSessions((list) => [...list, { day: "mon", minutes: 45, focus: "theory" }])}>
            <Plus aria-hidden="true" className="h-3.5 w-3.5" />
            {t("addPlanned")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const d = defaultPlan();
              setGoal(d.goalMinutes);
              setSessions(d.sessions);
            }}
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            {t("resetPlan")}
          </Button>
          <Button variant="primary" size="sm" className="ml-auto" disabled={busy || !dirty} onClick={() => void save()}>
            <Save aria-hidden="true" className="h-3.5 w-3.5" />
            {t("savePlan")}
          </Button>
        </div>
        <FailureMessage reason={failure} />
      </PanelBody>
    </Panel>
  );
}
