"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ExternalLink, Search, Sparkles } from "lucide-react";
import { useProgress } from "@/components/learning/progress-provider";
import { Panel } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { RESOURCE_TYPES, type ResourceDifficulty, type ResourceLanguage, type ResourceType } from "@/data/resources/catalog";
import { lessonIndex } from "@/features/curriculum/catalog";
import { summarizeProgress } from "@/features/progress/rules";
import { NO_FILTERS, filterResources, library, recommendResources, type LibraryResource, type ResourceFilters } from "@/features/resources/library";
import { cn } from "@/lib/utils/cn";
import { formatMinutes } from "@/lib/utils/format";
import { BookmarkButton } from "./shared";
import { useWorkspace } from "./workspace-provider";

export interface TrackOption {
  slug: string;
  code: string;
  title: string;
}

const selectClass = "h-9 w-full min-w-0 rounded-md border border-line-strong bg-surface px-2 text-sm text-fg";

function ResourceCard({ r, lessonTitles, trackCode }: { r: LibraryResource; lessonTitles: Record<string, string>; trackCode: Map<string, string> }) {
  const t = useTranslations("resources");
  const tUnits = useTranslations("units");
  const locale = useLocale();
  const units = { hour: tUnits("hour"), minute: tUnits("minute") };
  return (
    <Panel className="flex h-full flex-col gap-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-wide text-subtle">
            {trackCode.get(r.trackSlug)} · {r.publisher}
          </p>
          <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-start gap-1 text-sm font-semibold text-fg hover:text-accent">
            <span>{r.title}</span>
            <ExternalLink aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-subtle" />
            <span className="sr-only">{t("opensNewTab")}</span>
          </a>
        </div>
        <BookmarkButton kind="resource" target={r.url} label={r.title} size="icon" />
      </div>
      <p className="text-sm leading-relaxed text-muted">
        {r.description ? r.description[locale === "id" ? "id" : "en"] : t("lessonReference", { lessons: r.relatedLessons.map((s) => lessonTitles[s]).filter(Boolean).join(", ") })}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
        <StatusBadge tone="neutral">{t(`types.${r.type}`)}</StatusBadge>
        <StatusBadge tone="neutral">{t(`difficulty.${r.difficulty}`)}</StatusBadge>
        <StatusBadge tone="neutral">{r.language.toUpperCase()}</StatusBadge>
        {r.isFree ? <StatusBadge tone="success">{r.requiresAccount ? t("freeAccount") : t("free")}</StatusBadge> : <StatusBadge tone="warning">{t("paid")}</StatusBadge>}
        {r.estimatedMinutes ? <span className="text-xs text-subtle">≈ {formatMinutes(r.estimatedMinutes, units)}</span> : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-xs text-subtle">
        <span>{r.verifiedOn ? t("verifiedOn", { date: r.verifiedOn }) : t("notVerified")}</span>
        {r.relatedLessons.length ? (
          <span className="flex flex-wrap gap-x-2">
            {r.relatedLessons.slice(0, 3).map((slug) => (
              <Link key={slug} href={`/lessons/${slug}`} className="text-accent hover:underline">
                {lessonTitles[slug]}
              </Link>
            ))}
          </span>
        ) : null}
      </div>
    </Panel>
  );
}

export function ResourceLibrary({ tracks, lessonTitles }: { tracks: TrackOption[]; lessonTitles: Record<string, string> }) {
  const t = useTranslations("resources");
  const { records } = useProgress();
  const { mode, data } = useWorkspace();
  const [filters, setFilters] = useState<ResourceFilters>(NO_FILTERS);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const bookmarked = useMemo(() => new Set(data.bookmarks.filter((b) => b.kind === "resource").map((b) => b.target)), [data.bookmarks]);
  const results = filterResources(library, { ...filters, onlyUrls: bookmarkedOnly ? bookmarked : null });
  const filtering = bookmarkedOnly || JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);

  const summary = summarizeProgress(records, lessonIndex, {});
  const focusLessons = [summary.current?.ref.slug, summary.next?.slug].filter((s): s is string => Boolean(s));
  const recommended = recommendResources(library, { focusLessons, bookmarked });

  const set = (patch: Partial<ResourceFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const trackCode = new Map(tracks.map((tr) => [tr.slug, tr.code]));

  return (
    <div className="space-y-5">
      {!filtering && recommended.length > 0 ? (
        <section aria-labelledby="rec-title" className="space-y-3">
          <h2 id="rec-title" className="flex items-center gap-2 text-sm font-semibold text-fg">
            <Sparkles aria-hidden="true" className="h-4 w-4 text-accent" />
            {summary.startedLessons > 0 ? t("recommended") : t("recommendedStart")}
          </h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {recommended.map((r) => (
              <li key={r.url} className="min-w-0">
                <ResourceCard r={r} lessonTitles={lessonTitles} trackCode={trackCode} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Panel className="space-y-3 p-4" aria-label={t("filtersLabel")}>
        <label className="relative block">
          <span className="sr-only">{t("search")}</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder={t("searchPlaceholder")}
            className="h-10 w-full rounded-md border border-line-strong bg-sunken pl-9 pr-3 text-sm text-fg placeholder:text-subtle"
          />
        </label>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <label className="space-y-1 text-xs text-muted">
            <span>{t("topic")}</span>
            <select className={selectClass} value={filters.track ?? ""} onChange={(e) => set({ track: e.target.value || null })}>
              <option value="">{t("all")}</option>
              {tracks.map((tr) => (
                <option key={tr.slug} value={tr.slug}>
                  {tr.code} · {tr.title}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted">
            <span>{t("type")}</span>
            <select className={selectClass} value={filters.type ?? ""} onChange={(e) => set({ type: (e.target.value || null) as ResourceType | null })}>
              <option value="">{t("all")}</option>
              {RESOURCE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(`types.${type}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted">
            <span>{t("level")}</span>
            <select className={selectClass} value={filters.difficulty ?? ""} onChange={(e) => set({ difficulty: (e.target.value || null) as ResourceDifficulty | null })}>
              <option value="">{t("all")}</option>
              {(["beginner", "intermediate", "advanced"] as const).map((d) => (
                <option key={d} value={d}>
                  {t(`difficulty.${d}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted">
            <span>{t("language")}</span>
            <select className={selectClass} value={filters.language ?? ""} onChange={(e) => set({ language: (e.target.value || null) as ResourceLanguage | null })}>
              <option value="">{t("all")}</option>
              {(["en", "id", "zh"] as const).map((lang) => (
                <option key={lang} value={lang}>
                  {t(`languages.${lang}`)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-fg">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={filters.freeOnly} onChange={(e) => set({ freeOnly: e.target.checked })} className="h-4 w-4 accent-[var(--accent)]" />
            {t("freeOnly")}
          </label>
          {mode !== "signed-out" ? (
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={bookmarkedOnly} onChange={(e) => setBookmarkedOnly(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
              {t("bookmarkedOnly", { count: bookmarked.size })}
            </label>
          ) : null}
          {filtering ? (
            <button
              type="button"
              className="text-xs text-accent hover:underline"
              onClick={() => {
                setFilters(NO_FILTERS);
                setBookmarkedOnly(false);
              }}
            >
              {t("clear")}
            </button>
          ) : null}
          <p className={cn("ml-auto text-xs text-subtle")} aria-live="polite">
            {t("count", { count: results.length })}
          </p>
        </div>
      </Panel>

      {results.length === 0 ? (
        <p className="rounded-md border border-dashed border-line p-4 text-sm text-muted">{bookmarkedOnly && bookmarked.size === 0 ? t("noBookmarks") : t("noResults")}</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {results.map((r) => (
            <li key={r.url} className="min-w-0">
              <ResourceCard r={r} lessonTitles={lessonTitles} trackCode={trackCode} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
