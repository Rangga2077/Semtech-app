import type { ReactNode } from "react";

/** Shared SVG frame: scales to its container, labelled for screen readers. */
export function DiagramSvg({ viewBox, title, children }: { viewBox: string; title: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={title} className="h-auto w-full max-w-xl" style={{ fontFamily: "var(--font-sans)" }}>
      {children}
    </svg>
  );
}

export const ink = {
  fg: "var(--fg)",
  muted: "var(--muted)",
  subtle: "var(--subtle)",
  line: "var(--line-strong)",
  accent: "var(--accent)",
  accentSoft: "var(--accent-soft)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
  dangerSoft: "var(--danger-soft)",
  surface: "var(--raised)",
};
