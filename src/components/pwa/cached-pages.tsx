"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listCachedPages } from "@/lib/pwa/offline-cache";
import { useOfflineSupported } from "./save-offline";

/** Readable label for a cached path: "/lessons/ohms-law" → "lessons · ohms law". */
function label(path: string): string {
  const parts = path.split("/").filter(Boolean);
  return parts.length ? parts.map((p) => p.replace(/-/g, " ")).join(" · ") : "/";
}

/** Pages available offline on this device, with plain links (full page loads, served by the service worker). */
export function CachedPages() {
  const t = useTranslations("offline");
  const supported = useOfflineSupported();
  const [pages, setPages] = useState<string[] | null>(null);

  useEffect(() => {
    if (!supported) return;
    let active = true;
    void listCachedPages().then((list) => {
      if (active) setPages([...new Set(list)].sort());
    });
    return () => {
      active = false;
    };
  }, [supported]);

  return (
    <section aria-labelledby="cached-title" className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 id="cached-title" className="mr-auto text-sm font-semibold text-fg">{t("cachedTitle")}</h2>
        <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
          <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
          {t("retry")}
        </Button>
      </div>
      {!supported ? (
        <p className="text-sm text-muted">{t("unsupported")}</p>
      ) : pages === null ? null : pages.length === 0 ? (
        <p className="text-sm text-muted">{t("cachedEmpty")}</p>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {pages.map((path) => (
            <li key={path}>
              {/* A plain link: a full page load is what the service worker can answer offline. */}
              <a href={path} className="block truncate px-3 py-2 text-sm capitalize text-fg hover:bg-raised">
                {label(path)}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
