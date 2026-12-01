"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { AttemptStore } from "@/features/assessments/attempt-store";
import type { QuizAttempt } from "@/features/assessments/types";
import { browserStorage } from "@/features/progress/device-store";
import type { ProgressMode } from "@/lib/auth/session";

interface AttemptsContextValue {
  mode: ProgressMode;
  ready: boolean;
  loadFailed: boolean;
  attempts: QuizAttempt[];
  record: (attempt: QuizAttempt) => boolean;
}

const AttemptsContext = createContext<AttemptsContextValue | null>(null);

export function AttemptsProvider({
  mode,
  initialAttempts,
  loadFailed,
  children,
}: {
  mode: ProgressMode;
  initialAttempts: QuizAttempt[];
  loadFailed: boolean;
  children: ReactNode;
}) {
  const [store] = useState(() => new AttemptStore(mode, initialAttempts, browserStorage));
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  useEffect(() => store.start(), [store]);
  useEffect(() => store.hydrate(initialAttempts), [store, initialAttempts]);

  const value = useMemo<AttemptsContextValue>(
    () => ({ mode, loadFailed, ...snapshot, record: (attempt) => store.record(attempt) }),
    [mode, loadFailed, snapshot, store],
  );
  return <AttemptsContext.Provider value={value}>{children}</AttemptsContext.Provider>;
}

export function useAttempts(): AttemptsContextValue {
  const value = useContext(AttemptsContext);
  if (!value) throw new Error("useAttempts must be used inside <AttemptsProvider>");
  return value;
}
