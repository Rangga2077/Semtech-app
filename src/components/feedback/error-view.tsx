"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";
import { useOnlineStatus } from "@/hooks/use-online-status";

/**
 * Fallback for a page that failed to render. Shows no technical details
 * (server errors arrive with a generic message), only the reference id that
 * matches the server log, and offers a retry.
 */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("errors");
  const online = useOnlineStatus();
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;
  return (
    <div role="alert" className="mx-auto flex max-w-lg flex-col gap-3 py-10">
      <AlertTriangle aria-hidden="true" className="h-6 w-6 text-warning" />
      <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
      <p className="text-sm leading-relaxed text-muted">{online ? t("body") : t("offlineBody")}</p>
      {digest ? <p className="font-mono text-xs text-subtle">{t("reference", { id: digest })}</p> : null}
      <div className="flex flex-wrap gap-2 pt-1">
        <Button variant="primary" size="sm" onClick={() => retry()}>
          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
          {t("retry")}
        </Button>
        <Link href="/dashboard" className={buttonClasses("secondary", "sm")}>
          {t("dashboard")}
        </Link>
      </div>
    </div>
  );
}
