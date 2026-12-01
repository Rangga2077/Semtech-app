"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, Pause, Play, RotateCcw } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { formatSci } from "@/features/simulations/format";
import {
  ATMOSPHERE_PA,
  DEFAULT_PARAMS,
  PA_PER_TORR,
  classify,
  equilibriumPressure,
  rateOfRise,
  stepPressure,
  type VacuumControls,
  type VacuumStatus,
} from "@/features/simulations/vacuum/model";
import { SegmentedControl, SliderControl, ToggleControl, Readout } from "./controls";

const TICK_MS = 250;
const MAX_POINTS = 240;
/** Leak slider position 0–100 ↔ 0 or 10⁻⁶ – 10⁻¹ Pa·m³/s (log). */
const leakFromPosition = (pos: number) => (pos === 0 ? 0 : 10 ** (-6 + (pos / 100) * 5));

const statusTone: Record<VacuumStatus, StatusTone> = {
  vented: "neutral",
  "pumping-down": "info",
  "at-base": "success",
  "isolated-rising": "warning",
};

function Schematic({ pressure, controls, labels }: { pressure: number; controls: VacuumControls; labels: Record<string, string> }) {
  const valveColor = controls.valveOpen ? "var(--success)" : "var(--danger)";
  const pumpColor = controls.pumpOn ? "var(--success)" : "var(--subtle)";
  return (
    <svg viewBox="0 0 520 220" role="img" aria-label={labels.aria} className="h-auto w-full" style={{ fontFamily: "var(--font-sans)" }}>
      <rect x="30" y="40" width="170" height="130" rx="10" fill="var(--surface)" stroke="var(--fg)" strokeWidth="2.5" />
      <text x="115" y="96" textAnchor="middle" fontSize="12" fill="var(--muted)">{labels.chamber}</text>
      <text x="115" y="120" textAnchor="middle" fontSize="15" fontWeight="600" fill="var(--fg)" fontFamily="var(--font-mono)">{formatSci(pressure)} Pa</text>
      {/* leak */}
      {controls.leak > 0 ? (
        <g>
          <path d="M30 150 l-16 6 M30 156 l-18 0 M30 162 l-16 -4" stroke="var(--warning)" strokeWidth="2" />
          <text x="18" y="186" fontSize="11" fill="var(--warning)">{labels.leak}</text>
        </g>
      ) : null}
      {/* gauge */}
      <line x1="170" y1="40" x2="170" y2="22" stroke="var(--fg)" strokeWidth="2.5" />
      <circle cx="170" cy="14" r="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.5" />
      <text x="186" y="18" fontSize="11" fill="var(--accent)">{labels.gauge}</text>
      {/* line + valve */}
      <line x1="200" y1="105" x2="330" y2="105" stroke="var(--line-strong)" strokeWidth="6" />
      <polygon points="248,88 248,122 266,105" fill="var(--surface)" stroke={valveColor} strokeWidth="2.5" />
      <polygon points="284,88 284,122 266,105" fill="var(--surface)" stroke={valveColor} strokeWidth="2.5" />
      {!controls.valveOpen ? <line x1="266" y1="84" x2="266" y2="126" stroke={valveColor} strokeWidth="3" /> : null}
      <text x="266" y="146" textAnchor="middle" fontSize="11" fill={valveColor}>{controls.valveOpen ? labels.valveOpen : labels.valveClosed}</text>
      {/* pump */}
      <rect x="330" y="70" width="110" height="70" rx="35" fill="var(--surface)" stroke="var(--fg)" strokeWidth="2.5" />
      <circle cx="385" cy="105" r="20" fill="none" stroke={pumpColor} strokeWidth="3" strokeDasharray={controls.pumpOn ? "8 5" : undefined} />
      <text x="385" y="164" textAnchor="middle" fontSize="11" fill={pumpColor}>{controls.pumpOn ? labels.pumpOn : labels.pumpOff}</text>
      <line x1="440" y1="105" x2="500" y2="105" stroke="var(--line)" strokeWidth="4" strokeDasharray="6 4" />
      <text x="500" y="128" textAnchor="end" fontSize="11" fill="var(--subtle)">{labels.exhaust}</text>
    </svg>
  );
}

export function VacuumSimulator() {
  const t = useTranslations("simulations.vacuum");
  const [controls, setControls] = useState<VacuumControls>({ pumpOn: false, valveOpen: true, leak: 0, efficiency: 1 });
  const [leakPos, setLeakPos] = useState(0);
  const [speed, setSpeed] = useState<"1" | "5" | "20">("5");
  const [running, setRunning] = useState(true);
  const [state, setState] = useState({ time: 0, pressure: ATMOSPHERE_PA, history: [{ time: 0, pressure: ATMOSPHERE_PA }] });
  const controlsRef = useRef(controls);
  useEffect(() => {
    controlsRef.current = controls;
  }, [controls]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const dt = (TICK_MS / 1000) * Number(speed);
      setState((prev) => {
        const pressure = stepPressure(prev.pressure, dt, DEFAULT_PARAMS, controlsRef.current);
        const time = prev.time + dt;
        const history = [...prev.history, { time: Number(time.toFixed(2)), pressure }].slice(-MAX_POINTS);
        return { time, pressure, history };
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [running, speed]);

  const { status, faults } = classify(state.pressure, DEFAULT_PARAMS, controls);
  const base = equilibriumPressure(DEFAULT_PARAMS, controls);
  const isolated = !controls.pumpOn || !controls.valveOpen;
  const update = (patch: Partial<VacuumControls>) => setControls((c) => ({ ...c, ...patch }));

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <Panel aria-labelledby="vac-controls">
        <PanelHeader code="IN" title={<span id="vac-controls">{t("controls")}</span>} />
        <PanelBody className="space-y-4">
          <ToggleControl label={t("pump")} checked={controls.pumpOn} onChange={(pumpOn) => update({ pumpOn })} onLabel={t("on")} offLabel={t("off")} />
          <ToggleControl label={t("valve")} checked={controls.valveOpen} onChange={(valveOpen) => update({ valveOpen })} onLabel={t("open")} offLabel={t("closed")} />
          <SliderControl
            label={t("leak")}
            value={leakPos}
            min={0}
            max={100}
            step={1}
            display={controls.leak === 0 ? t("none") : `${formatSci(controls.leak, 2)} Pa·m³/s`}
            onChange={(pos) => {
              setLeakPos(pos);
              update({ leak: leakFromPosition(pos) });
            }}
          />
          <SliderControl
            label={t("efficiency")}
            value={Math.round(controls.efficiency * 100)}
            min={10}
            max={100}
            step={5}
            display={`${Math.round(controls.efficiency * 100)} %`}
            onChange={(v) => update({ efficiency: v / 100 })}
            hint={t("efficiencyHint")}
          />
          <SegmentedControl
            label={t("speed")}
            value={speed}
            options={[
              { value: "1", label: "1×" },
              { value: "5", label: "5×" },
              { value: "20", label: "20×" },
            ]}
            onChange={setSpeed}
          />
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause aria-hidden="true" className="h-3.5 w-3.5" /> : <Play aria-hidden="true" className="h-3.5 w-3.5" />}
              {running ? t("pause") : t("resume")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setState({ time: 0, pressure: ATMOSPHERE_PA, history: [{ time: 0, pressure: ATMOSPHERE_PA }] })}
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              {t("vent")}
            </Button>
          </div>
        </PanelBody>
      </Panel>

      <div className="min-w-0 space-y-5">
        <Panel aria-labelledby="vac-system">
          <PanelHeader
            code="SYS"
            title={<span id="vac-system">{t("system")}</span>}
            action={<StatusBadge tone={statusTone[status]}>{t(`status.${status}`)}</StatusBadge>}
          />
          <PanelBody className="bg-sunken">
            <Schematic
              pressure={state.pressure}
              controls={controls}
              labels={{
                aria: t("aria"),
                chamber: t("chamber"),
                gauge: t("gauge"),
                leak: t("leakLabel"),
                valveOpen: t("valveOpenLabel"),
                valveClosed: t("valveClosedLabel"),
                pumpOn: t("pumpOnLabel"),
                pumpOff: t("pumpOffLabel"),
                exhaust: t("exhaust"),
              }}
            />
          </PanelBody>
        </Panel>

        <div className="grid gap-3 sm:grid-cols-4">
          <Readout label={t("pressurePa")} value={formatSci(state.pressure)} />
          <Readout label={t("pressureTorr")} value={formatSci(state.pressure / PA_PER_TORR)} />
          <Readout label={isolated ? t("rateOfRise") : t("basePressure")} value={isolated ? `${formatSci(rateOfRise(DEFAULT_PARAMS, controls), 2)} Pa/s` : `${formatSci(base, 2)} Pa`} />
          <Readout label={t("elapsed")} value={`${Math.round(state.time)} s`} />
        </div>

        {faults.length ? (
          <div role="alert" className="space-y-1.5 rounded-md border border-warning/50 bg-warning-soft p-3 text-sm text-fg">
            {faults.map((f) => (
              <p key={f} className="flex items-start gap-2">
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                {t(`faults.${f}`)}
              </p>
            ))}
          </div>
        ) : null}

        <Panel aria-labelledby="vac-chart">
          <PanelHeader code="TREND" title={<span id="vac-chart">{t("chartTitle")}</span>} description={t("chartDescription")} />
          <PanelBody>
            <div className="h-60 w-full" role="img" aria-label={t("chartAria", { pressure: formatSci(state.pressure) })}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={state.history} margin={{ top: 8, right: 16, bottom: 4, left: 8 }}>
                  <CartesianGrid stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="time" type="number" domain={["dataMin", "dataMax"]} tickFormatter={(v: number) => `${Math.round(v)} s`} tick={{ fill: "var(--subtle)", fontSize: 11, fontFamily: "var(--font-mono)" }} tickLine={false} axisLine={{ stroke: "var(--line)" }} />
                  <YAxis
                    scale="log"
                    domain={[0.1, 200_000]}
                    allowDataOverflow
                    ticks={[0.1, 1, 10, 100, 1000, 10000, 100000]}
                    tickFormatter={(v: number) => formatSci(v, 1)}
                    tick={{ fill: "var(--subtle)", fontSize: 11, fontFamily: "var(--font-mono)" }}
                    tickLine={false}
                    axisLine={false}
                    width={64}
                  />
                  <Tooltip
                    cursor={{ stroke: "var(--line-strong)" }}
                    content={({ active, payload }) => {
                      const point = active ? (payload?.[0]?.payload as { time: number; pressure: number } | undefined) : undefined;
                      if (!point) return null;
                      return (
                        <div className="rounded-md border border-line bg-overlay px-3 py-2 font-mono text-xs shadow-overlay">
                          <p className="text-fg">{formatSci(point.pressure)} Pa</p>
                          <p className="text-muted">t = {Math.round(point.time)} s</p>
                        </div>
                      );
                    }}
                  />
                  <Line type="monotone" dataKey="pressure" stroke="var(--chart-1)" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </PanelBody>
        </Panel>
      </div>
    </div>
  );
}
