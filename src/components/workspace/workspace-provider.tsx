"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { browserStorage } from "@/features/progress/device-store";
import {
  deleteNoteAction,
  deleteSessionAction,
  logSessionAction,
  saveNoteAction,
  savePlanAction,
  saveProjectWorkAction,
  setBookmarkAction,
} from "@/features/workspace/actions";
import { createDeviceBackend } from "@/features/workspace/device-backend";
import { WorkspaceStore, type WorkspaceSnapshot } from "@/features/workspace/store";
import type { WorkspaceBackend, WorkspaceData } from "@/features/workspace/types";
import type { ProgressMode } from "@/lib/auth/session";

const cloudBackend: WorkspaceBackend = {
  saveNote: saveNoteAction,
  deleteNote: deleteNoteAction,
  setBookmark: setBookmarkAction,
  saveProjectWork: saveProjectWorkAction,
  logSession: logSessionAction,
  deleteSession: deleteSessionAction,
  savePlan: savePlanAction,
};

interface WorkspaceContextValue extends WorkspaceSnapshot {
  mode: ProgressMode;
  /** True when the server could not load cloud workspace data for this page. */
  loadFailed: boolean;
  store: WorkspaceStore;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

/** Notes, bookmarks, project work, study log and plan. Remount (key) when the mode or user changes. */
export function WorkspaceProvider({
  mode,
  initial,
  loadFailed,
  scope,
  children,
}: {
  mode: ProgressMode;
  initial: WorkspaceData;
  loadFailed: boolean;
  /** Data mode + user id: keeps drafts apart per account on a shared browser. */
  scope: string;
  children: ReactNode;
}) {
  const [store] = useState(
    () => new WorkspaceStore({ mode, initial, scope, backend: mode === "device" ? createDeviceBackend(browserStorage) : cloudBackend, storage: browserStorage }),
  );
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  useEffect(() => store.start(), [store]);

  return <WorkspaceContext.Provider value={{ ...snapshot, mode, loadFailed, store }}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return value;
}
