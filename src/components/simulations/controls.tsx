"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Labelled range slider with a live value readout. */
export function SliderControl({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-fg">{label}</label>
        <output htmlFor={id} className="numeric font-mono text-sm text-accent">{display}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-6 w-full cursor-pointer accent-[var(--accent)]"
      />
      {hint ? <p className="text-xs text-subtle">{hint}</p> : null}
    </div>
  );
}

/** Segmented choice (radio group styled as buttons). */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="space-y-1.5">
      <p className="text-sm text-fg">{label}</p>
      <div className="flex flex-wrap gap-1 rounded-md border border-line-strong p-0.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={option.value === value}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-9 flex-1 rounded-sm px-3 text-sm transition-colors",
              option.value === value ? "bg-accent text-on-accent" : "text-muted hover:text-fg",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** On/off switch with a word, not colour alone. */
export function ToggleControl({
  label,
  checked,
  onChange,
  onLabel,
  offLabel,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  onLabel: string;
  offLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md border border-line-strong bg-raised px-3 py-2 text-left text-sm"
    >
      <span className="text-fg">{label}</span>
      <span
        className={cn(
          "rounded-sm px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide",
          checked ? "bg-success-soft text-success" : "bg-sunken text-muted",
        )}
      >
        {checked ? onLabel : offLabel}
      </span>
    </button>
  );
}

export function Readout({ label, value, tone = "fg" }: { label: string; value: ReactNode; tone?: "fg" | "warning" | "danger" | "success" }) {
  const tones = { fg: "text-fg", warning: "text-warning", danger: "text-danger", success: "text-success" };
  return (
    <div className="rounded-md border border-line bg-raised p-3">
      <p className="font-mono text-[11px] uppercase tracking-wider text-subtle">{label}</p>
      <p className={cn("numeric mt-1 font-mono text-lg font-semibold", tones[tone])}>{value}</p>
    </div>
  );
}
