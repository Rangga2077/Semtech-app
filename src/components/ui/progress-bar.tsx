import { cn } from "@/lib/utils/cn";
import { clampPercent } from "@/lib/utils/format";

export function ProgressBar({
  value,
  label,
  className,
}: {
  /** 0–100; values outside the range are clamped. */
  value: number;
  /** Accessible name, e.g. "Track 01 progress". */
  label: string;
  className?: string;
}) {
  const percent = clampPercent(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-sunken", className)}
    >
      <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}
