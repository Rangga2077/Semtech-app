import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

/** Labelled text input with an optional hint, wired up for screen readers. */
export function Field({ label, hint, className, id, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="flex items-baseline justify-between text-sm font-medium text-fg">
        {label}
        {hint ? (
          <span id={hintId} className="text-xs font-normal text-subtle">
            {hint}
          </span>
        ) : null}
      </label>
      <input
        id={inputId}
        aria-describedby={hintId}
        className={cn(
          "h-11 w-full rounded-md border border-line-strong bg-sunken px-3 text-sm text-fg placeholder:text-subtle",
          "focus-visible:border-accent",
          className,
        )}
        {...props}
      />
    </div>
  );
}
