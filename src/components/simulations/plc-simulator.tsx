"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { ALL_OFF, advanceCarriage, scan, type ContactState, type FieldDevices, type PlcOutputs, type ScanResult } from "@/features/simulations/plc/model";
import { cn } from "@/lib/utils/cn";
import { ToggleControl } from "./controls";

const SCAN_MS = 100;
const ON = "var(--success)";
const OFF = "var(--line-strong)";

/** Momentary push button: held with pointer, Space or Enter. */
function MomentaryButton({ label, sublabel, onChange, tone }: { label: string; sublabel: string; onChange: (pressed: boolean) => void; tone: "start" | "stop" }) {
  const [pressed, setPressed] = useState(false);
  const set = (value: boolean) => {
    setPressed(value);
    onChange(value);
  };
  const keyDown = (e: KeyboardEvent) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      set(true);
    }
  };
  const keyUp = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") set(false);
  };
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onPointerDown={() => set(true)}
      onPointerUp={() => set(false)}
      onPointerLeave={() => pressed && set(false)}
      onKeyDown={keyDown}
      onKeyUp={keyUp}
      className={cn(
        "flex min-h-14 flex-1 select-none flex-col items-center justify-center rounded-md border-2 px-3 py-2 text-sm font-semibold transition-transform",
        tone === "start" ? "border-success text-success" : "border-danger text-danger",
        pressed ? "scale-95 bg-raised" : "bg-surface",
      )}
    >
      {label}
      <span className="font-mono text-[10px] font-normal text-subtle">{sublabel}</span>
    </button>
  );
}

function Contact({ x, y, state, label }: { x: number; y: number; state: ContactState; label: string }) {
  const color = state.passes ? ON : OFF;
  return (
    <g>
      <line x1={x - 22} y1={y} x2={x - 8} y2={y} stroke={color} strokeWidth="2.5" />
      <line x1={x + 8} y1={y} x2={x + 22} y2={y} stroke={color} strokeWidth="2.5" />
      <line x1={x - 8} y1={y - 12} x2={x - 8} y2={y + 12} stroke={color} strokeWidth="2.5" />
      <line x1={x + 8} y1={y - 12} x2={x + 8} y2={y + 12} stroke={color} strokeWidth="2.5" />
      {state.kind === "XIO" ? <line x1={x - 10} y1={y + 12} x2={x + 10} y2={y - 12} stroke={color} strokeWidth="2" /> : null}
      <text x={x} y={y - 18} textAnchor="middle" fontSize="10.5" fill="var(--fg)" fontFamily="var(--font-mono)">
        {state.address.replace("_", ".")}
      </text>
      <text x={x} y={y + 26} textAnchor="middle" fontSize="10" fill="var(--muted)">{label}</text>
    </g>
  );
}

function Coil({ x, y, on, address, label }: { x: number; y: number; on: boolean; address: string; label: string }) {
  const color = on ? ON : OFF;
  return (
    <g>
      <path d={`M ${x - 8} ${y - 12} Q ${x - 16} ${y} ${x - 8} ${y + 12} M ${x + 8} ${y - 12} Q ${x + 16} ${y} ${x + 8} ${y + 12}`} fill="none" stroke={color} strokeWidth="2.5" />
      <text x={x} y={y - 18} textAnchor="middle" fontSize="10.5" fill="var(--fg)" fontFamily="var(--font-mono)">{address}</text>
      <text x={x} y={y + 26} textAnchor="middle" fontSize="10" fill="var(--muted)">{label}</text>
    </g>
  );
}

type LadderLabels = Record<"aria" | "start" | "seal" | "stop" | "estop" | "guard" | "endLimit" | "motor" | "runLamp" | "faultLamp", string>;

function Ladder({ result, labels }: { result: ScanResult; labels: LadderLabels }) {
  const { motor, runLamp, faultLamp } = result.rungs;
  const wire = (x1: number, x2: number, y: number, on: boolean) => <line x1={x1} y1={y} x2={x2} y2={y} stroke={on ? ON : OFF} strokeWidth="2.5" />;
  const branchOn = motor.start.passes || motor.seal.passes;
  const seriesNames = [labels.stop, labels.estop, labels.guard, labels.endLimit];
  return (
    <svg viewBox="0 0 640 370" role="img" aria-label={labels.aria} className="h-auto w-full min-w-[34rem]" style={{ fontFamily: "var(--font-sans)" }}>
      <line x1="20" y1="20" x2="20" y2="350" stroke={ON} strokeWidth="4" />
      <line x1="620" y1="20" x2="620" y2="350" stroke="var(--line-strong)" strokeWidth="4" />
      {/* Rung 1 */}
      <text x="26" y="34" fontSize="10" fill="var(--subtle)" fontFamily="var(--font-mono)">1</text>
      {wire(20, 48, 70, true)}
      <Contact x={70} y={70} state={motor.start} label={labels.start} />
      {wire(92, 120, 70, motor.start.passes)}
      <line x1="40" y1="70" x2="40" y2="130" stroke={ON} strokeWidth="2.5" />
      {wire(40, 48, 130, true)}
      <Contact x={70} y={130} state={motor.seal} label={labels.seal} />
      {wire(92, 120, 130, motor.seal.passes)}
      <line x1="120" y1="70" x2="120" y2="130" stroke={branchOn ? ON : OFF} strokeWidth="2.5" />
      {motor.series.map((c, i) => {
        const x = 170 + i * 92;
        const upstream = branchOn && motor.series.slice(0, i).every((s) => s.passes);
        return (
          <g key={c.address}>
            {wire(x - 50, x - 22, 70, upstream)}
            <Contact x={x} y={70} state={c} label={seriesNames[i]!} />
          </g>
        );
      })}
      {wire(498, 556, 70, motor.energized)}
      <Coil x={578} y={70} on={motor.energized} address="Q0.0" label={labels.motor} />
      {wire(594, 620, 70, motor.energized)}
      {/* Rung 2 */}
      <text x="26" y="184" fontSize="10" fill="var(--subtle)" fontFamily="var(--font-mono)">2</text>
      {wire(20, 48, 205, true)}
      <Contact x={70} y={205} state={runLamp.contact} label={labels.motor} />
      {wire(92, 556, 205, runLamp.energized)}
      <Coil x={578} y={205} on={runLamp.energized} address="Q0.1" label={labels.runLamp} />
      {wire(594, 620, 205, runLamp.energized)}
      {/* Rung 3 */}
      <text x="26" y="254" fontSize="10" fill="var(--subtle)" fontFamily="var(--font-mono)">3</text>
      {wire(20, 48, 270, true)}
      <Contact x={70} y={270} state={faultLamp.estop} label={labels.estop} />
      <line x1="40" y1="270" x2="40" y2="330" stroke={ON} strokeWidth="2.5" />
      {wire(40, 48, 330, true)}
      <Contact x={70} y={330} state={faultLamp.guard} label={labels.guard} />
      <line x1="120" y1="270" x2="120" y2="330" stroke={faultLamp.energized ? ON : OFF} strokeWidth="2.5" />
      {wire(92, 120, 270, faultLamp.estop.passes)}
      {wire(92, 120, 330, faultLamp.guard.passes)}
      {wire(120, 556, 270, faultLamp.energized)}
      <Coil x={578} y={270} on={faultLamp.energized} address="Q0.2" label={labels.faultLamp} />
      {wire(594, 620, 270, faultLamp.energized)}
    </svg>
  );
}

export function PlcSimulator() {
  const t = useTranslations("simulations.plc");
  const [field, setField] = useState<Omit<FieldDevices, "endOfTravel">>({ startPressed: false, stopPressed: false, estopPressed: false, guardClosed: true });
  const [position, setPosition] = useState(0);
  const [result, setResult] = useState<ScanResult>(() => scan({ startPressed: false, stopPressed: false, estopPressed: false, guardClosed: true, endOfTravel: false }, ALL_OFF));
  const live = useRef({ field, position, outputs: ALL_OFF as PlcOutputs });

  useEffect(() => {
    live.current.field = field;
  }, [field]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const state = live.current;
      const next = scan({ ...state.field, endOfTravel: state.position >= 100 }, state.outputs);
      state.outputs = next.outputs;
      state.position = advanceCarriage(state.position, next.outputs.Q0_0, SCAN_MS / 1000);
      setResult(next);
      setPosition(state.position);
    }, SCAN_MS);
    return () => window.clearInterval(id);
  }, []);

  const set = (patch: Partial<typeof field>) => setField((f) => ({ ...f, ...patch }));
  const ioRows: [string, string, boolean][] = [
    ["I0.0", t("io.start"), result.inputs.I0_0],
    ["I0.1", t("io.stop"), result.inputs.I0_1],
    ["I0.2", t("io.estop"), result.inputs.I0_2],
    ["I0.3", t("io.guard"), result.inputs.I0_3],
    ["I0.4", t("io.endLimit"), result.inputs.I0_4],
    ["Q0.0", t("io.motor"), result.outputs.Q0_0],
    ["Q0.1", t("io.runLamp"), result.outputs.Q0_1],
    ["Q0.2", t("io.faultLamp"), result.outputs.Q0_2],
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <div className="space-y-5">
        <Panel aria-labelledby="plc-panel">
          <PanelHeader code="HMI" title={<span id="plc-panel">{t("operatorPanel")}</span>} />
          <PanelBody className="space-y-4">
            <div className="flex gap-2">
              <MomentaryButton label={t("start")} sublabel="NO · I0.0" tone="start" onChange={(startPressed) => set({ startPressed })} />
              <MomentaryButton label={t("stop")} sublabel="NC · I0.1" tone="stop" onChange={(stopPressed) => set({ stopPressed })} />
            </div>
            <p className="text-xs text-subtle">{t("holdHint")}</p>
            <ToggleControl label={t("estop")} checked={field.estopPressed} onChange={(estopPressed) => set({ estopPressed })} onLabel={t("pressed")} offLabel={t("released")} />
            <ToggleControl label={t("guard")} checked={field.guardClosed} onChange={(guardClosed) => set({ guardClosed })} onLabel={t("closed")} offLabel={t("open")} />
            <div className="flex flex-wrap gap-2">
              <StatusBadge tone={result.outputs.Q0_1 ? "success" : "neutral"}>{result.outputs.Q0_1 ? t("running") : t("stopped")}</StatusBadge>
              {result.outputs.Q0_2 ? <StatusBadge tone="danger">{t("fault")}</StatusBadge> : null}
            </div>
          </PanelBody>
        </Panel>

        <Panel aria-labelledby="plc-io">
          <PanelHeader code="I/O" title={<span id="plc-io">{t("ioTable")}</span>} />
          <table className="w-full text-sm">
            <tbody className="divide-y divide-line">
              {ioRows.map(([address, name, value]) => (
                <tr key={address}>
                  <td className="px-4 py-1.5 font-mono text-xs text-subtle">{address}</td>
                  <td className="px-2 py-1.5 text-fg">{name}</td>
                  <td className="px-4 py-1.5 text-right">
                    <span className={cn("font-mono text-xs", value ? "text-success" : "text-muted")}>{value ? "1 · ON" : "0 · OFF"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <div className="min-w-0 space-y-5">
        <Panel aria-labelledby="plc-machine">
          <PanelHeader
            code="MECH"
            title={<span id="plc-machine">{t("machine")}</span>}
            action={
              <Button variant="ghost" size="sm" onClick={() => (live.current.position = 0)}>
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                {t("resetCarriage")}
              </Button>
            }
          />
          <PanelBody className="space-y-2">
            <div className="relative h-14 rounded-md border border-line bg-sunken" aria-hidden="true">
              <div className="absolute inset-y-0 right-0 w-1.5 rounded-r-md bg-warning" />
              <div
                className={cn("absolute top-2 h-10 w-16 rounded-sm border-2", result.outputs.Q0_0 ? "border-success bg-success-soft" : "border-line-strong bg-raised")}
                style={{ left: `calc((100% - 4rem) * ${position / 100})` }}
              />
            </div>
            <p className="numeric font-mono text-xs text-muted">
              {t("position", { percent: Math.round(position) })} · {result.inputs.I0_4 ? t("atEnd") : t("travelling")}
            </p>
          </PanelBody>
        </Panel>

        <Panel aria-labelledby="plc-ladder">
          <PanelHeader code="LAD" title={<span id="plc-ladder">{t("ladder")}</span>} description={t("ladderDescription")} />
          <PanelBody className="overflow-x-auto bg-sunken">
            <Ladder
              result={result}
              labels={{
                aria: t("ladderAria"),
                start: t("io.start"),
                seal: t("seal"),
                stop: t("io.stop"),
                estop: t("io.estop"),
                guard: t("io.guard"),
                endLimit: t("io.endLimit"),
                motor: t("io.motor"),
                runLamp: t("io.runLamp"),
                faultLamp: t("io.faultLamp"),
              }}
            />
          </PanelBody>
        </Panel>

        <div className="rounded-md border border-line bg-surface p-3 text-xs leading-relaxed text-muted">
          <p>{t("explainSeal")}</p>
          <p className="mt-1.5">{t("explainFailSafe")}</p>
          <p className="mt-1.5 text-warning">{t("safetyNote")}</p>
        </div>
      </div>
    </div>
  );
}
