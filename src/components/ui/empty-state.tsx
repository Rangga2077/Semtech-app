import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Shown instead of zeros or invented numbers when there is no data yet. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-start gap-2 rounded-md border border-dashed border-line p-4", className)}>
      <Icon aria-hidden="true" className="h-5 w-5 text-subtle" strokeWidth={1.75} />
      <p className="text-sm font-medium text-fg">{title}</p>
      {description ? <p className="text-xs leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
