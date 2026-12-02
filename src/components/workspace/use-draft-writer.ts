"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Draft } from "@/features/workspace/drafts";
import type { WorkspaceStore } from "@/features/workspace/store";

const DELAY_MS = 400;

/**
 * Writes an editor's draft to this browser shortly after typing stops, and
 * immediately when the page is hidden or closed or the editor unmounts.
 * `schedule(null)` removes the draft (the text matches the saved version again).
 */
export function useDraftWriter(store: WorkspaceStore, key: string) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // undefined: nothing scheduled; null: remove the draft.
  const next = useRef<Draft | null | undefined>(undefined);

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const value = next.current;
    next.current = undefined;
    if (value === undefined) return;
    if (value === null) store.removeDraft(key);
    else store.putDraft(value);
  }, [store, key]);

  const schedule = useCallback(
    (draft: Draft | null) => {
      next.current = draft;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, DELAY_MS);
    },
    [flush],
  );

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
  }, [flush]);

  return { schedule, flush };
}
