"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { CloudDownload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { isPageCached, listCachedPages, offlineCacheSupported, savePagesOffline } from "@/lib/pwa/offline-cache";

const noop = () => () => {};

/** False on the server and on plain-http origins (where browsers disable offline caching). */
export function useOfflineSupported(): boolean {
  return useSyncExternalStore(noop, offlineCacheSupported, () => false);
}

type Status = { kind: "idle" } | { kind: "saving"; done: number } | { kind: "done"; failed: number };

/** "Save for offline" for a track: the track page and all of its lessons. */
export function SaveTrackOffline({ paths }: { paths: string[] }) {
  const t = useTranslations("offline");
  const supported = useOfflineSupported();
  const online = useOnlineStatus();
  const [cached, setCached] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const key = paths.join("|");

  useEffect(() => {
    if (!supported) return;
    let active = true;
    void listCachedPages().then((list) => {
      if (active) setCached(paths.filter((p) => list.includes(p)).length);
    });
    return () => {
      active = false;
    };
    // `key` stands for `paths`, which is a new array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported, key, status.kind]);

  if (!supported) {
    return <p className="text-xs leading-relaxed text-subtle">{t("unsupported")}</p>;
  }

  async function save() {
    setStatus({ kind: "saving", done: 0 });
    const failed = await savePagesOffline(paths, (done) => setStatus({ kind: "saving", done }));
    setStatus({ kind: "done", failed: failed.length });
  }

  const all = cached === paths.length;
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
      <Button variant="secondary" size="sm" disabled={!online || status.kind === "saving"} onClick={() => void save()}>
        <CloudDownload aria-hidden="true" className="h-3.5 w-3.5" />
        {status.kind === "saving"
          ? t("saving", { done: status.done, total: paths.length })
          : all
            ? t("refresh")
            : t("saveTrack", { count: paths.length })}
      </Button>
      <span role="status" aria-live="polite">
        {status.kind === "done" && status.failed > 0
          ? t("partial", { failed: status.failed })
          : cached !== null
            ? t("cachedCount", { cached, total: paths.length })
            : ""}
      </span>
    </div>
  );
}

/** Badge on a lesson that is in the offline cache. Nothing otherwise. */
export function OfflineAvailability({ path }: { path: string }) {
  const t = useTranslations("offline");
  const supported = useOfflineSupported();
  const [cached, setCached] = useState(false);
  useEffect(() => {
    if (!supported) return;
    let active = true;
    // The service worker stores the page after it loads, so check again shortly after.
    const check = () => void isPageCached(path).then((value) => active && setCached(value));
    check();
    const timer = setTimeout(check, 1500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [supported, path]);
  if (!cached) return null;
  return (
<StatusBadge tone="success">{t("available")}</StatusBadge>
  );
}
