"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Pause, Play } from "lucide-react";
import { Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, YAxis, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { createRandom } from "@/features/simulations/format";
import {
  DEFAULT_THRESHOLDS,
  PARAMETERS,
  SPECS,
  evaluate,
  initialState,
  isFlatlined,
  nextSample,
  type Fault,
  type Level,
  type Parameter,
  type SensorState,
  type Thresholds,
} from "@/features/simulations/sensors/model";
import { SliderControl, ToggleControl } from "./controls";

const TICK_MS = 500;
const MAX_POINTS = 120;
const FAULTS: Fault[] = ["heater-runaway", "bearing-wear", "gauge-stuck"];
const levelTone: Record<Level | "suspect", StatusTone> = { normal: "success", warning: "warning", alarm: "danger", suspect: "info" };

type Point = { n: number } & Record<Parameter, number>;
interface LogEntry {
  n: number;
  parameter: Parameter;
  level: Level | "suspect";
}

function SmallChart({ parameter, data, thresholds, label }: { parameter: Parameter; data: Point[]; thresholds: Thresholds; label: string }) {
  const spec = SPECS[parameter];
  return (
    <div className="h-36 w-full" role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <YAxis domain={[spec.min, spec.max]} width={40} tick={{ fill: "var(--subtle)", fontSize: 10, fontFamily: "var(--font-mono)" }} tickLine={false} axisLine={false} />
          <ReferenceLine y={thresholds.warning} stroke="var(--warning)" strokeDasharray="4 4" />
          <ReferenceLine y={thresholds.alarm} stroke="var(--danger)" strokeDasharray="4 4" />
          <Tooltip
            cursor={{ stroke: "var(--line-strong)" }}
            content={({ active, payload }) => {
              const point = active ? (payload?.[0]?.payload as Point | undefined) : undefined;
              if (!point) return null;
              return (
                <div className="rounded-md border border-line bg-overlay px-2 py-1 font-mono text-xs text-fg shadow-overlay">
                  {point[parameter].toFixed(2)} {spec.unit}
                </div>
              );
            }}
          />
          <Line type="linear" dataKey={parameter} stroke="var(--chart-1)" strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SensorSimulator() {
  const t = useTranslations("simulations.sensors");
  const [running, setRunning] = useState(true);
  const [faults, setFaults] = useState<Set<Fault>>(new Set());
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);
  const [history, setHistory] = useState<Point[]>([]);
  const [log, setLog] = useState<LogEntry[]>([]);
  const live = useRef({
    state: initialState() as SensorState,
    n: 0,
    random: createRandom(7),
    faults,
    levels: {} as Record<Parameter, Level | "suspect">,
    thresholds,
    history: [] as Point[],
  });

  useEffect(() => {
    live.current.faults = faults;
  }, [faults]);
  useEffect(() => {
    live.current.thresholds = thresholds;
  }, [thresholds]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const ref = live.current;
      ref.state = nextSample(ref.state, ref.faults, TICK_MS / 1000, ref.random);
      ref.n += 1;
      const point: Point = { n: ref.n, ...ref.state.values };
      ref.history = [...ref.history, point].slice(-MAX_POINTS);
      // Log level changes (including a suspected stuck sensor).
      const entries: LogEntry[] = [];
      for (const p of PARAMETERS) {
        const level: Level | "suspect" = isFlatlined(ref.history.map((x) => x[p])) ? "suspect" : evaluate(point[p], ref.thresholds[p]);
        if (ref.levels[p] !== undefined && ref.levels[p] !== level) entries.push({ n: ref.n, parameter: p, level });
        ref.levels[p] = level;
      }
      setHistory(ref.history);
      if (entries.length) setLog((l) => [...entries, ...l].slice(0, 20));
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [running]);

  const latest = history.at(-1);
  const levelOf = (p: Parameter): Level | "suspect" =>
    latest ? (isFlatlined(history.map((x) => x[p])) ? "suspect" : evaluate(latest[p], thresholds[p])) : "normal";

  const toggleFault = (fault: Fault, on: boolean) =>
    setFaults((prev) => {
      const next = new Set(prev);
      if (on) next.add(fault);
      else next.delete(fault);
      return next;
    });

  const setThreshold = (p: Parameter, key: keyof Thresholds, value: number) =>
    setThresholds((prev) => {
      const current = { ...prev[p], [key]: value };
      // Keep warning below alarm.
      if (key === "warning" && current.warning >= current.alarm) current.alarm = Number((current.warning + SPECS[p].step).toFixed(2));
      if (key === "alarm" && current.alarm <= current.warning) current.warning = Number((current.alarm - SPECS[p].step).toFixed(2));
      return { ...prev, [p]: current };
    });

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <div className="space-y-5">
        <Panel aria-labelledby="sens-faults">
          <PanelHeader code="FLT" title={<span id="sens-faults">{t("faultsTitle")}</span>} description={t("faultsDescription")} />
          <PanelBody className="space-y-2">
            {FAULTS.map((f) => (
              <ToggleControl key={f} label={t(`faults.${f}`)} checked={faults.has(f)} onChange={(on) => toggleFault(f, on)} onLabel={t("active")} offLabel={t("inactive")} />
            ))}
            <Button variant="secondary" size="sm" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause aria-hidden="true" className="h-3.5 w-3.5" /> : <Play aria-hidden="true" className="h-3.5 w-3.5" />}
              {running ? t("pause") : t("resume")}
            </Button>
          </PanelBody>
        </Panel>
        <Panel aria-labelledby="sens-thresholds">
          <PanelHeader code="LIM" title={<span id="sens-thresholds">{t("thresholdsTitle")}</span>} />
          <PanelBody className="space-y-4">
            {PARAMETERS.map((p) => (
              <fieldset key={p} className="space-y-2">
                <legend className="text-xs font-medium uppercase tracking-wider text-subtle">{t(`params.${p}`)}</legend>
                <SliderControl label={t("warning")} value={thresholds[p].warning} min={SPECS[p].min} max={SPECS[p].max} step={SPECS[p].step} display={`${thresholds[p].warning} ${SPECS[p].unit}`} onChange={(v) => setThreshold(p, "warning", v)} />
                <SliderControl label={t("alarm")} value={thresholds[p].alarm} min={SPECS[p].min} max={SPECS[p].max} step={SPECS[p].step} display={`${thresholds[p].alarm} ${SPECS[p].unit}`} onChange={(v) => setThreshold(p, "alarm", v)} />
              </fieldset>
            ))}
          </PanelBody>
        </Panel>
      </div>

      <div className="min-w-0 space-y-5">
        {/* Stacked small multiples: wide charts read time series best, one parameter per row. */}
        <div className="grid gap-4">
          {PARAMETERS.map((p) => {
            const level = levelOf(p);
            return (
              <Panel key={p} aria-labelledby={`sens-${p}`}>
                <PanelHeader
                  title={<span id={`sens-${p}`}>{t(`params.${p}`)}</span>}
                  action={<StatusBadge tone={levelTone[level]}>{t(`levels.${level}`)}</StatusBadge>}
                />
                <PanelBody className="grid gap-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-start">
                  <div className="space-y-2">
                    <p className="numeric font-mono text-2xl font-semibold text-fg">
                      {latest ? latest[p].toFixed(p === "temperature" ? 1 : 2) : "—"} <span className="text-sm text-muted">{SPECS[p].unit}</span>
                    </p>
                    <p className="text-xs leading-relaxed text-muted">{t(`explain.${p}.${level}`)}</p>
                  </div>
                  <SmallChart parameter={p} data={history} thresholds={thresholds[p]} label={t("chartAria", { parameter: t(`params.${p}`) })} />
                </PanelBody>
              </Panel>
            );
          })}
        </div>
        <p className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5"><span className="h-0 w-5 border-t-2 border-dashed border-warning" />{t("legendWarning")}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-0 w-5 border-t-2 border-dashed border-danger" />{t("legendAlarm")}</span>
        </p>

        <Panel aria-labelledby="sens-log">
          <PanelHeader code="LOG" title={<span id="sens-log">{t("logTitle")}</span>} />
          {log.length === 0 ? (
            <PanelBody><p className="text-sm text-muted">{t("logEmpty")}</p></PanelBody>
          ) : (
            <ul className="divide-y divide-line">
              {log.map((entry, i) => (
                <li key={`${entry.n}-${entry.parameter}-${i}`} className="flex items-center gap-3 px-4 py-2 text-sm">
                  <span className="numeric w-16 font-mono text-xs text-subtle">#{entry.n}</span>
                  <span className="flex-1 text-fg">{t(`params.${entry.parameter}`)}</span>
                  <StatusBadge tone={levelTone[entry.level]}>{t(`levels.${entry.level}`)}</StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
