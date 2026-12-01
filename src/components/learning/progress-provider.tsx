"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { saveLessonProgressAction } from "@/features/progress/actions";
import { browserStorage } from "@/features/progress/device-store";
import { ProgressStore, type SaveState } from "@/features/progress/progress-store";
import type { ProgressMap, ProgressUpdate } from "@/features/progress/types";
import type { ProgressMode } from "@/lib/auth/session";

export type { SaveState };

interface ProgressContextValue {
  mode: ProgressMode;
  ready: boolean;
  /** True when the server could not load cloud progress for this page. */
  loadFailed: boolean;
  records: ProgressMap;
  saveStates: Record<string, SaveState>;
  saveProgress: (lessonSlug: string, update: ProgressUpdate, options?: { immediate?: boolean }) => void;
  retry: (lessonSlug: string) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

/**
 * Provides lesson progress to the academy. Remount it (key) when the mode
 * changes, e.g. after signing in, so a fresh store is created.
 */
export function ProgressProvider({
  mode,
  initialRecords,
  loadFailed,
  children,
}: {
  mode: ProgressMode;
  initialRecords: ProgressMap;
  loadFailed: boolean;
  children: ReactNode;
}) {
  const [store] = useState(
    () => new ProgressStore({ mode, initialRecords, save: saveLessonProgressAction, storage: browserStorage }),
  );
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  useEffect(() => store.start(), [store]);
  useEffect(() => store.hydrate(initialRecords), [store, initialRecords]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      mode,
      loadFailed,
      ...snapshot,
      saveProgress: (slug, update, options) => store.saveProgress(slug, update, options),
      retry: (slug) => store.retry(slug),
    }),
    [mode, loadFailed, snapshot, store],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (!value) throw new Error("useProgress must be used inside <ProgressProvider>");
  return value;
}
