import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Panel: the standard bordered container. Flat (no shadow) so dense
 * dashboards read as one instrument surface rather than floating cards.
 */
export function Panel({ className, ...props }: HTMLAttributes<HTMLElement>) {
  // min-w-0: as a grid/flex child, never let truncated content widen the column.
  return <section className={cn("min-w-0 rounded-lg border border-line bg-surface", className)} {...props} />;
}

interface PanelHeaderProps {
  title: ReactNode;
  /** Short monospace label shown before the title, e.g. "SYS" or "T01". */
  code?: string;
  description?: ReactNode;
  action?: ReactNode;
  headingLevel?: "h2" | "h3";
}

export function PanelHeader({ title, code, description, action, headingLevel = "h2" }: PanelHeaderProps) {
  const Heading = headingLevel;
  return (
    <header className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
      <div className="min-w-0">
        <Heading className="flex items-center gap-2 text-sm font-semibold text-fg">
          {code ? <span className="font-mono text-[11px] font-medium tracking-wider text-subtle">{code}</span> : null}
          <span className="truncate">{title}</span>
        </Heading>
        {description ? <p className="mt-0.5 text-xs text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function PanelBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-4", className)} {...props} />;
}
