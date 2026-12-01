"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { useProgress, type SaveState } from "./progress-provider";

const tones: Record<SaveState, StatusTone> = {
  idle: "neutral",
  saving: "info",
  "saved-cloud": "success",
  "saved-device": "info",
  pending: "warning",
  "not-seeded": "warning",
  "device-error": "danger",
};

/** Explicit save state for one lesson's progress, with a retry for failed cloud saves. */
export function SaveStatus({ lessonSlug }: { lessonSlug: string }) {
  const t = useTranslations("progress.save");
  const { mode, saveStates, retry } = useProgress();

  if (mode === "signed-out") {
    return (
      <p className="text-xs text-muted">
        <Link href={`/login?next=/lessons/${lessonSlug}`} className="text-accent underline-offset-4 hover:underline">
          {t("signIn")}
        </Link>{" "}
        {t("signInSuffix")}
      </p>
    );
  }

  const state = saveStates[lessonSlug] ?? "idle";
  if (state === "idle") {
    return <p className="text-xs text-subtle">{mode === "device" ? t("deviceHint") : t("cloudHint")}</p>;
  }

  return (
    <div role="status" aria-live="polite" className="flex flex-wrap items-center gap-2 text-xs text-muted">
      <StatusBadge tone={tones[state]}>{t(`states.${state}`)}</StatusBadge>
      <span>{t(`hints.${state}`)}</span>
      {state === "pending" || state === "not-seeded" ? (
        <button type="button" onClick={() => retry(lessonSlug)} className="text-accent underline-offset-4 hover:underline">
          {t("retry")}
        </button>
      ) : null}
    </div>
  );
}
