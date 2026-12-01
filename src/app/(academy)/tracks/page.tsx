import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import { LessonSetProgress } from "@/components/learning/progress-indicators";
import { Panel } from "@/components/ui/panel";
import { tracks } from "@/data/curriculum/tracks";
import { lessonsInTrack, upcomingTopics } from "@/features/curriculum/catalog";
import { localize } from "@/types/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("tracks");
  return { title: t("title") };
}

export default async function TracksPage() {
  const t = await getTranslations("tracks");
  const locale = await getLocale();

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
        <p className="mt-0.5 text-sm text-muted">{t("subtitle")}</p>
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {tracks.map((track) => {
          const lessons = lessonsInTrack(track.slug);
          const upcoming = upcomingTopics(track).length;
          const title = localize(track.title, locale);
          return (
            <li key={track.slug} className="min-w-0">
              <Panel className="h-full transition-colors hover:border-line-strong">
                <Link href={`/tracks/${track.slug}`} className="flex h-full flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-medium text-accent">{track.code}</p>
                      <h2 className="mt-0.5 text-base font-semibold text-fg">{title}</h2>
                    </div>
                    <ChevronRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-subtle" />
                  </div>
                  <p className="text-sm leading-relaxed text-muted">{localize(track.description, locale)}</p>
                  <p className="numeric mt-auto font-mono text-[11px] text-subtle">
                    {t("lessonCount", { count: lessons.length })} · {t("upcomingCount", { count: upcoming })}
                  </p>
                  <LessonSetProgress lessonSlugs={lessons.map((l) => l.slug)} label={t("trackProgress", { track: title })} />
                </Link>
              </Panel>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
