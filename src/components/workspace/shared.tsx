"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Bookmark, BookmarkCheck, LogIn } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Draft } from "@/features/workspace/drafts";
import { useOnlineStatus } from "@/hooks/use-online-status";
import type { BookmarkKind, MutationFailure } from "@/features/workspace/types";
import { cn } from "@/lib/utils/cn";
import { useWorkspace } from "./workspace-provider";

/** Starts a download of a text file in the browser. */
export function downloadText(fileName: string, text: string, type = "text/markdown;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Shown where personal data would be, when Supabase is configured but nobody is signed in. */
export function SignInNotice({ next, title, body }: { next: string; title: string; body: string }) {
  const t = useTranslations("workspace");
  return (
    <EmptyState
      icon={LogIn}
      title={title}
      description={body}
      action={
        <Link href={`/login?next=${encodeURIComponent(next)}`} className={buttonClasses("primary", "sm")}>
          {t("signIn")}
        </Link>
      }
    />
  );
}

/** Message for a failed write, never claiming it was saved. */
export function FailureMessage({ reason, className }: { reason: MutationFailure | null; className?: string }) {
  const t = useTranslations("workspace.errors");
  if (!reason) return null;
  return (
    <p role="alert" className={cn("rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger", className)}>
      {t(reason)}
    </p>
  );
}

/** Bookmark toggle for a resource (by URL) or a lesson (by slug). Hidden when signed out. */
export function BookmarkButton({ kind, target, label, size = "sm" }: { kind: BookmarkKind; target: string; label: string; size?: "sm" | "icon" }) {
  const t = useTranslations("workspace");
  const { mode, data, store } = useWorkspace();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<MutationFailure | null>(null);
  if (mode === "signed-out") return null;
  const on = data.bookmarks.some((b) => b.kind === kind && b.target === target);

  async function toggle() {
    setBusy(true);
    setFailed(null);
    const result = await store.setBookmark(kind, target, !on);
    if (!result.ok) setFailed(result.reason);
    setBusy(false);
  }

  const Icon = on ? BookmarkCheck : Bookmark;
  return (
    <span className="inline-flex items-center gap-2">
      <Button
        type="button"
        variant={on ? "secondary" : "ghost"}
        size={size === "icon" ? "icon" : "sm"}
        className={size === "icon" ? "h-8 w-8" : undefined}
        aria-pressed={on}
        aria-label={size === "icon" ? `${on ? t("bookmarked") : t("bookmark")}: ${label}` : undefined}
        disabled={busy}
        onClick={() => void toggle()}
      >
        <Icon aria-hidden="true" className={cn("h-3.5 w-3.5", on && "text-accent")} />
        {size === "icon" ? null : on ? t("bookmarked") : t("bookmark")}
      </Button>
      {failed ? <span role="alert" className="text-xs text-danger">{t(`errors.${failed}`)}</span> : null}
    </span>
  );
}

/** "2026-12-01T09:14:00Z" → "2026-12-01 09:14" in the viewer's time zone. */
function localTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * State of an editor's draft: a conflict to resolve, a save waiting for the
 * connection, or changes restored from an earlier visit. Never says "saved"
 * for something the backend has not confirmed.
 */
export function DraftBanner({
  draft,
  savedVersionAt,
  restored,
  busy,
  onRetry,
  onLoadSaved,
  onKeepMine,
  onDiscard,
}: {
  draft: Draft | undefined;
  /** updatedAt of the stored version (shown in a conflict). */
  savedVersionAt: string | null;
  restored: boolean;
  busy: boolean;
  onRetry: () => void;
  onLoadSaved: () => void;
  onKeepMine: () => void;
  onDiscard: () => void;
}) {
  const t = useTranslations("workspace.drafts");
  const online = useOnlineStatus();
  if (!draft) return null;

  if (draft.conflict) {
    return (
      <div role="alert" className="space-y-2 rounded-md border border-warning/40 bg-warning-soft p-3 text-xs text-fg">
        <p className="font-medium text-warning">{t("conflictTitle")}</p>
        <p>{t("conflictBody", { time: savedVersionAt ? localTime(savedVersionAt) : "?" })}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" disabled={busy} onClick={onLoadSaved}>
            {t("conflictLoad")}
          </Button>
          <Button variant="secondary" size="sm" disabled={busy} onClick={onKeepMine}>
            {t("conflictKeep")}
          </Button>
        </div>
      </div>
    );
  }

  if (draft.pending) {
    return (
      <div role="status" className="flex flex-wrap items-center gap-2 rounded-md border border-warning/40 bg-warning-soft px-3 py-2 text-xs text-fg">
        <StatusBadge tone="warning">{t("pendingBadge")}</StatusBadge>
        <span className="min-w-0 flex-1">{online ? t("pendingOnline") : t("pendingOffline")}</span>
        <Button variant="ghost" size="sm" disabled={busy} onClick={onRetry}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  if (restored) {
    return (
      <div role="status" className="flex flex-wrap items-center gap-2 rounded-md border border-info/40 bg-info-soft px-3 py-2 text-xs text-fg">
        <span className="min-w-0 flex-1">{t("restored", { time: localTime(draft.savedAt) })}</span>
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => {
            if (window.confirm(t("discardConfirm"))) onDiscard();
          }}
        >
          {t("discard")}
        </Button>
      </div>
    );
  }
  return null;
}
