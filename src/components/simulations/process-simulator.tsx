"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { DEFAULT_PROCESS, recommendedEtchTime, simulateProcess, type ProcessInput, type ProcessOutcome, type ProcessResult } from "@/features/simulations/process/model";
import { cn } from "@/lib/utils/cn";
import { Readout, SegmentedControl, SliderControl } from "./controls";

type Stage = "deposited" | "patterned" | "etched" | "stripped";
const STAGES: Stage[] = ["deposited", "patterned", "etched", "stripped"];

const outcomeTone: Record<ProcessOutcome, StatusTone> = {
  "no-film": "neutral",
  "under-etch": "warning",
  cleared: "success",
  "excess-over-etch": "warning",
  "resist-failure": "danger",
};

const COLORS = { substrate: "var(--line-strong)", film: "var(--chart-1)", resist: "var(--warning)" };

/** Cross-section of one feature: substrate, film, resist, with the opening in the middle. */
function CrossSection({ input, result, stage, title }: { input: ProcessInput; result: ProcessResult; stage: Stage; title: string }) {
  const width = 300;
  const substrateTop = 170;
  const scale = 130 / Math.max(result.filmThickness + input.resistThickness, 300); // px per nm
  const film = result.filmThickness * scale;
  const openW = (input.maskOpening / 100) * (width - 40);
  const openX = 20 + (width - 40 - openW) / 2;

  const resistThickness = stage === "patterned" ? input.resistThickness : stage === "etched" ? result.resistRemaining : 0;
  const resist = resistThickness * scale;
  const showResist = stage === "patterned" || stage === "etched";
  const etched = stage === "etched" || stage === "stripped";
  const remaining = etched ? result.remainingInOpening * scale : film;
  // If the resist failed, the protected film is attacked too (shown thinned).
  const protectedFilm = etched ? film - result.protectedFilmLoss * scale : film;
  const gouge = etched ? result.substrateLoss * scale : 0;

  return (
    <figure className="min-w-0">
      <svg viewBox={`0 0 ${width} 220`} role="img" aria-label={title} className="h-auto w-full">
        {/* substrate with optional gouge in the opening */}
        <path
          d={`M0 ${substrateTop} H${openX} V${substrateTop + gouge} H${openX + openW} V${substrateTop} H${width} V220 H0 Z`}
          fill={COLORS.substrate}
          opacity="0.55"
        />
        {/* film left and right of the opening, and what is left inside it */}
        <rect x="0" y={substrateTop - protectedFilm} width={openX} height={protectedFilm} fill={COLORS.film} />
        <rect x={openX + openW} y={substrateTop - protectedFilm} width={width - openX - openW} height={protectedFilm} fill={COLORS.film} />
        {stage === "deposited" ? <rect x={openX} y={substrateTop - film} width={openW} height={film} fill={COLORS.film} /> : null}
        {stage !== "deposited" && remaining > 0 ? <rect x={openX} y={substrateTop - remaining} width={openW} height={remaining} fill={COLORS.film} /> : null}
        {showResist && resist > 0 ? (
          <>
            <rect x="0" y={substrateTop - protectedFilm - resist} width={openX} height={resist} fill={COLORS.resist} opacity="0.85" />
            <rect x={openX + openW} y={substrateTop - protectedFilm - resist} width={width - openX - openW} height={resist} fill={COLORS.resist} opacity="0.85" />
          </>
        ) : null}
      </svg>
      <figcaption className="mt-1 text-center text-xs text-muted">{title}</figcaption>
    </figure>
  );
}

function WaferTop({ stage, label }: { stage: Stage; label: string }) {
  const fill = stage === "patterned" || stage === "etched" ? COLORS.resist : COLORS.film;
  const dies: { x: number; y: number }[] = [];
  for (let gx = -4; gx < 4; gx++) for (let gy = -4; gy < 4; gy++) {
    const cx = gx * 18 + 9;
    const cy = gy * 18 + 9;
    if (Math.hypot(cx + (cx > 0 ? 9 : -9), cy + (cy > 0 ? 9 : -9)) < 78) dies.push({ x: 90 + gx * 18, y: 90 + gy * 18 });
  }
  return (
    <svg viewBox="0 0 180 180" role="img" aria-label={label} className="mx-auto h-auto w-full max-w-[160px]">
      <circle cx="90" cy="90" r="80" fill={fill} opacity="0.35" stroke="var(--fg)" strokeWidth="2" />
      {dies.map((d) => (
        <rect key={`${d.x}-${d.y}`} x={d.x + 1} y={d.y + 1} width="16" height="16" fill="none" stroke="var(--line-strong)" strokeWidth="1" />
      ))}
      <path d="M86 170 L90 164 L94 170 Z" fill="var(--fg)" />
    </svg>
  );
}

export function ProcessSimulator() {
  const t = useTranslations("simulations.process");
  const [input, setInput] = useState<ProcessInput>(DEFAULT_PROCESS);
  const [stage, setStage] = useState<Stage>("etched");
  const result = simulateProcess(input);
  const set = (patch: Partial<ProcessInput>) => setInput((prev) => ({ ...prev, ...patch }));

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <Panel aria-labelledby="proc-controls">
        <PanelHeader code="RCP" title={<span id="proc-controls">{t("recipe")}</span>} />
        <PanelBody className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-wider text-subtle">1 · {t("steps.deposition")}</p>
          <SliderControl label={t("depositionRate")} value={input.depositionRate} min={10} max={200} step={5} display={`${input.depositionRate} nm/min`} onChange={(v) => set({ depositionRate: v })} />
          <SliderControl label={t("depositionTime")} value={input.depositionTime} min={0} max={20} step={0.5} display={`${input.depositionTime} min`} onChange={(v) => set({ depositionTime: v })} />
          <p className="text-xs font-medium uppercase tracking-wider text-subtle">2 · {t("steps.lithography")}</p>
          <SliderControl label={t("resistThickness")} value={input.resistThickness} min={200} max={2000} step={50} display={`${input.resistThickness} nm`} onChange={(v) => set({ resistThickness: v })} />
          <SliderControl label={t("maskOpening")} value={input.maskOpening} min={10} max={80} step={5} display={`${input.maskOpening} %`} onChange={(v) => set({ maskOpening: v })} />
          <p className="text-xs font-medium uppercase tracking-wider text-subtle">3 · {t("steps.etch")}</p>
          <SliderControl label={t("etchRate")} value={input.etchRate} min={20} max={300} step={10} display={`${input.etchRate} nm/min`} onChange={(v) => set({ etchRate: v })} />
          <SliderControl label={t("etchTime")} value={input.etchTime} min={0} max={20} step={0.25} display={`${input.etchTime} min`} onChange={(v) => set({ etchTime: v })} />
          <SliderControl label={t("resistSelectivity")} value={input.resistSelectivity} min={1} max={10} step={0.5} display={`${input.resistSelectivity} : 1`} onChange={(v) => set({ resistSelectivity: v })} hint={t("selectivityHint")} />
          <SliderControl label={t("substrateSelectivity")} value={input.substrateSelectivity} min={2} max={50} step={1} display={`${input.substrateSelectivity} : 1`} onChange={(v) => set({ substrateSelectivity: v })} />
          <Button variant="secondary" size="sm" onClick={() => set({ etchTime: Number(recommendedEtchTime(input).toFixed(2)) })} disabled={result.filmThickness === 0}>
            <Wand2 aria-hidden="true" className="h-3.5 w-3.5" />
            {t("suggestEtch")}
          </Button>
        </PanelBody>
      </Panel>

      <div className="min-w-0 space-y-5">
        <Panel aria-labelledby="proc-view">
          <PanelHeader
            code="X-SEC"
            title={<span id="proc-view">{t("crossSection")}</span>}
            action={<StatusBadge tone={outcomeTone[result.outcome]}>{t(`outcomes.${result.outcome}.label`)}</StatusBadge>}
          />
          <PanelBody className="space-y-4 bg-sunken">
            <SegmentedControl label={t("stage")} value={stage} options={STAGES.map((s) => ({ value: s, label: t(`stages.${s}`) }))} onChange={setStage} />
            <div className="grid gap-4 sm:grid-cols-2">
              <CrossSection input={input} result={result} stage="patterned" title={t("before")} />
              <CrossSection input={input} result={result} stage={stage} title={`${t("after")}: ${t(`stages.${stage}`)}`} />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
              {(["film", "resist", "substrate"] as const).map((k) => (
                <span key={k} className="inline-flex items-center gap-1.5">
                  <span className={cn("h-3 w-3 rounded-sm")} style={{ background: COLORS[k], opacity: k === "substrate" ? 0.55 : 1 }} />
                  {t(`legend.${k}`)}
                </span>
              ))}
            </div>
          </PanelBody>
        </Panel>

        <div className="grid gap-3 sm:grid-cols-4">
          <Readout label={t("readouts.film")} value={`${Math.round(result.filmThickness)} nm`} />
          <Readout label={t("readouts.clearTime")} value={Number.isFinite(result.timeToClear) ? `${result.timeToClear.toFixed(2)} min` : "—"} />
          <Readout label={t("readouts.overEtch")} value={`${Math.round(result.overEtchPercent)} %`} tone={result.outcome === "excess-over-etch" ? "warning" : "fg"} />
          <Readout label={t("readouts.resistLeft")} value={`${Math.round(result.resistRemaining)} nm`} tone={result.outcome === "resist-failure" ? "danger" : "fg"} />
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
          <div className="rounded-md border border-line bg-surface p-4 text-sm leading-relaxed text-fg">
            <p>{t(`outcomes.${result.outcome}.explain`, { remaining: Math.round(result.remainingInOpening), loss: Math.round(result.substrateLoss) })}</p>
            <p className="mt-2 text-xs text-muted">{t("modelNote")}</p>
          </div>
          <div className="rounded-md border border-line bg-surface p-3">
            <WaferTop stage={stage} label={t("waferAria", { stage: t(`stages.${stage}`) })} />
            <p className="mt-1 text-center text-xs text-muted">{t("waferTop")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
