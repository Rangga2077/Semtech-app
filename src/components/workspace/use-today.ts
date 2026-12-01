"use client";

import { useSyncExternalStore } from "react";
import { localDate } from "@/features/workspace/schedule";

/**
 * Today's date in the viewer's own time zone. Null during server rendering,
 * so dates are never computed in the laptop's time zone for a phone in
 * another one (and hydration never mismatches). Re-checked every minute.
 */
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
}

function snapshot(): string {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return `${localDate(new Date(), timeZone)}|${timeZone}`;
}

export function useToday(): { today: string; timeZone: string } | null {
  const value = useSyncExternalStore(subscribe, snapshot, () => null);
  if (!value) return null;
  const [today, timeZone] = value.split("|") as [string, string];
  return { today, timeZone };
}
