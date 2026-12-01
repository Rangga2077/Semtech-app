"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { RESISTOR_RATING_W, solveCircuit, type CircuitResult, type Topology } from "@/features/simulations/circuit/model";
import { formatEng } from "@/features/simulations/format";
import { Readout, SegmentedControl, SliderControl } from "./controls";

/** Slider position 0–100 ↔ 1 Ω – 100 kΩ on a log scale, snapped to 2 significant figures. */
const toOhms = (position: number) => Number((10 ** (position / 20)).toPrecision(2));
const toPosition = (ohms: number) => 20 * Math.log10(ohms);

/** Horizontal resistor positions on the top wire for 1, 2 or 3 resistors in series. */
const SERIES_X: Record<number, number[]> = { 1: [260], 2: [190, 330], 3: [160, 260, 360] };

function Schematic({ topology, result, labels }: { topology: Topology; result: CircuitResult; labels: { source: string } }) {
  const n = result.resistors.length;
  const resistorBox = (x: number, y: number, vertical: boolean, i: number) => (
    <g key={i}>
      <rect
        x={vertical ? x - 10 : x - 28}
        y={vertical ? y - 28 : y - 10}
        width={vertical ? 20 : 56}
        height={vertical ? 56 : 20}
        rx="3"
        fill="var(--surface)"
        stroke={result.resistors[i]?.overRating ? "var(--danger)" : "var(--fg)"}
        strokeWidth="2.5"
      />
      <text x={vertical ? x + 18 : x} y={vertical ? y - 4 : y - 18} textAnchor={vertical ? "start" : "middle"} fontSize="12" fontWeight="600" fill="var(--fg)" fontFamily="var(--font-mono)">
        R{i + 1}
      </text>
      <text x={vertical ? x + 18 : x} y={vertical ? y + 12 : y + 30} textAnchor={vertical ? "start" : "middle"} fontSize="11" fill="var(--muted)" fontFamily="var(--font-mono)">
        {formatEng(result.resistors[i]!.resistance, "Ω", 2)}
      </text>
    </g>
  );

  return (
    <svg viewBox="0 0 520 240" role="img" aria-label={`${topology} circuit with ${n} resistors`} className="h-auto w-full" style={{ fontFamily: "var(--font-sans)" }}>
      {/* Source */}
      <line x1="60" y1="60" x2="60" y2="104" stroke="var(--line-strong)" strokeWidth="3" />
      <line x1="60" y1="136" x2="60" y2="190" stroke="var(--line-strong)" strokeWidth="3" />
      <line x1="40" y1="108" x2="80" y2="108" stroke="var(--fg)" strokeWidth="3" />
      <line x1="48" y1="122" x2="72" y2="122" stroke="var(--fg)" strokeWidth="5" />
      <text x="88" y="112" fontSize="14" fill="var(--fg)" fontFamily="var(--font-mono)">+</text>
      <text x="22" y="170" fontSize="11" fill="var(--muted)">{labels.source}</text>

      {topology === "series" ? (
        <>
          <path d="M60 60 H460 V190 H60" fill="none" stroke="var(--line-strong)" strokeWidth="3" />
          {result.resistors.map((_, i) => resistorBox(SERIES_X[n]![i]!, 60, false, i))}
          <text x="260" y="214" textAnchor="middle" fontSize="12" fill="var(--accent)" fontFamily="var(--font-mono)">
            I = {formatEng(result.totalCurrent, "A")}
          </text>
          <polygon points="260,184 272,190 260,196" fill="var(--accent)" transform="rotate(180 266 190)" />
        </>
      ) : (
        <>
          <path d="M60 60 H460 M60 190 H460" fill="none" stroke="var(--line-strong)" strokeWidth="3" />
          {result.resistors.map((r, i) => {
            const x = 180 + i * 120;
            return (
              <g key={i}>
                <line x1={x} y1="60" x2={x} y2="190" stroke="var(--line-strong)" strokeWidth="3" />
                {resistorBox(x, 125, true, i)}
                <text x={x} y="210" textAnchor="middle" fontSize="11" fill="var(--accent)" fontFamily="var(--font-mono)">
                  {formatEng(r.current, "A")}
                </text>
              </g>
            );
          })}
          <text x="110" y="50" textAnchor="middle" fontSize="12" fill="var(--accent)" fontFamily="var(--font-mono)">
            I = {formatEng(result.totalCurrent, "A")}
          </text>
        </>
      )}
    </svg>
  );
}

export function CircuitSimulator() {
  const t = useTranslations("simulations.circuit");
  const [voltage, setVoltage] = useState(12);
  const [topology, setTopology] = useState<Topology>("series");
  const [count, setCount] = useState(2);
  const [resistances, setResistances] = useState([220, 470, 1000]);

  const active = resistances.slice(0, count);
  const result = solveCircuit({ voltage, topology, resistances: active });

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <Panel aria-labelledby="circuit-controls">
        <PanelHeader code="IN" title={<span id="circuit-controls">{t("controls")}</span>} />
        <PanelBody className="space-y-5">
          <SliderControl label={t("voltage")} value={voltage} min={0} max={24} step={0.5} display={formatEng(voltage, "V")} onChange={setVoltage} hint={t("voltageHint")} />
          <SegmentedControl
            label={t("topology")}
            value={topology}
            options={[
              { value: "series", label: t("series") },
              { value: "parallel", label: t("parallel") },
            ]}
            onChange={setTopology}
          />
          <SegmentedControl
            label={t("count")}
            value={String(count) as "1" | "2" | "3"}
            options={[
              { value: "1", label: "1" },
              { value: "2", label: "2" },
              { value: "3", label: "3" },
            ]}
            onChange={(v) => setCount(Number(v))}
          />
          {active.map((r, i) => (
            <SliderControl
              key={i}
              label={`R${i + 1}`}
              value={toPosition(r)}
              min={0}
              max={100}
              step={1}
              display={formatEng(r, "Ω", 2)}
              onChange={(position) => setResistances((prev) => prev.map((value, j) => (j === i ? toOhms(position) : value)))}
            />
          ))}
        </PanelBody>
      </Panel>

      <div className="min-w-0 space-y-5">
        <Panel aria-labelledby="circuit-diagram">
          <PanelHeader code="SCH" title={<span id="circuit-diagram">{t("diagram")}</span>} />
          <PanelBody className="bg-sunken">
            <Schematic topology={topology} result={result} labels={{ source: formatEng(voltage, "V") }} />
          </PanelBody>
        </Panel>

        <div className="grid gap-3 sm:grid-cols-3">
          <Readout label={t("equivalent")} value={formatEng(result.equivalentResistance, "Ω")} />
          <Readout label={t("totalCurrent")} value={formatEng(result.totalCurrent, "A")} tone={result.warnings.includes("high-current") ? "warning" : "fg"} />
          <Readout label={t("totalPower")} value={formatEng(result.totalPower, "W")} />
        </div>

        {result.warnings.length ? (
          <div role="alert" className="space-y-1 rounded-md border border-warning/50 bg-warning-soft p-3 text-sm text-fg">
            {result.warnings.map((w) => (
              <p key={w} className="flex items-start gap-2">
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                {t(`warnings.${w}`, { rating: RESISTOR_RATING_W })}
              </p>
            ))}
          </div>
        ) : null}

        <Panel aria-labelledby="circuit-table">
          <PanelHeader code="CALC" title={<span id="circuit-table">{t("calculations")}</span>} description={topology === "series" ? t("seriesRule") : t("parallelRule")} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead className="border-b border-line text-xs text-subtle">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">{t("component")}</th>
                  <th scope="col" className="px-3 py-2 font-medium">R</th>
                  <th scope="col" className="px-3 py-2 font-medium">V = I × R</th>
                  <th scope="col" className="px-3 py-2 font-medium">I</th>
                  <th scope="col" className="px-3 py-2 font-medium">P = V × I</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line font-mono text-xs">
                {result.resistors.map((r, i) => (
                  <tr key={i}>
                    <th scope="row" className="px-4 py-2 font-sans text-sm font-normal text-fg">R{i + 1}</th>
                    <td className="numeric px-3 py-2 text-muted">{formatEng(r.resistance, "Ω")}</td>
                    <td className="numeric px-3 py-2 text-fg">{formatEng(r.voltage, "V")}</td>
                    <td className="numeric px-3 py-2 text-fg">{formatEng(r.current, "A")}</td>
                    <td className={`numeric px-3 py-2 ${r.overRating ? "text-danger" : "text-fg"}`}>
                      {formatEng(r.power, "W")}
                      {r.overRating ? ` (${t("overRating")})` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}
