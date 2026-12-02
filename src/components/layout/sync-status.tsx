"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CloudOff, RefreshCw, WifiOff } from "lucide-react";
import { useProgress } from "@/components/learning/progress-provider";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { unsyncedCount } from "@/features/workspace/drafts";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { claimOfflineCache } from "@/lib/pwa/offline-cache";
import { cn } from "@/lib/utils/cn";

/** Lesson progress and notebook/project edits that the cloud has not confirmed yet. */
export function useUnsyncedCount(): number {
  const { saveStates } = useProgress();
  const { drafts } = useWorkspace();
  const progress = Object.values(saveStates).filter((s) => s === "pending" || s === "not-seeded").length;
  return progress + unsyncedCount(drafts);
}

/** Header chip: how many changes are waiting for the cloud, with a retry. Hidden when there are none. */
export function SyncStatus({ className }: { className?: string }) {
  const t = useTranslations("sync");
  const { saveStates, retry } = useProgress();
  const { mode, syncing, store } = useWorkspace();
  const count = useUnsyncedCount();
  if (mode !== "cloud" || count === 0) return null;

  function retryAll() {
    for (const [slug, state] of Object.entries(saveStates)) if (state === "pending" || state === "not-seeded") retry(slug);
    void store.syncPending();
  }

  return (
    <button
      type="button"
      onClick={retryAll}
      disabled={syncing}
      title={t("hint")}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-sm border border-warning/40 bg-warning-soft px-2 text-xs text-warning hover:border-warning disabled:opacity-70",
        className,
      )}
    >
      {syncing ? <RefreshCw aria-hidden="true" className="h-3.5 w-3.5 animate-spin" /> : <CloudOff aria-hidden="true" className="h-3.5 w-3.5" />}
      <span>{syncing ? t("syncing") : t("pending", { count })}</span>
    </button>
  );
}

/** Full-width notice under the header while the browser reports no network. */
export function OfflineBanner() {
  const t = useTranslations("sync");
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div role="status" className="flex items-start gap-2 border-b border-warning/40 bg-warning-soft px-4 py-2 text-xs text-fg sm:px-6 lg:px-8">
      <WifiOff aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
      <p className="min-w-0">
        <span className="font-medium text-warning">{t("offlineTitle")}</span> {t("offlineBody")}{" "}
        <Link href="/offline" className="text-accent underline-offset-4 hover:underline">
          {t("offlineLink")}
        </Link>
      </p>
    </div>
  );
}

/** Clears cached pages when another account takes over this browser. Renders nothing. */
export function CacheOwnerGuard({ owner }: { owner: string }) {
  useEffect(() => {
    void claimOfflineCache(owner);
  }, [owner]);
  return null;
}
