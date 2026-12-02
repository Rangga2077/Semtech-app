import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronLeft, Clock } from "lucide-react";
import { LessonSetProgress, LessonStatusPill } from "@/components/learning/progress-indicators";
import { SaveTrackOffline } from "@/components/pwa/save-offline";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { getTrackBySlug } from "@/data/curriculum/tracks";
import { getModules, upcomingTopics } from "@/features/curriculum/catalog";
import { localize } from "@/types/content";
import { BookOpen } from "lucide-react";

export async function generateMetadata({ params }: PageProps<"/tracks/[slug]">): Promise<Metadata> {
  const track = getTrackBySlug((await params).slug);
  if (!track) return {};
  return { title: localize(track.title, await getLocale()) };
}

export default async function TrackPage({ params }: PageProps<"/tracks/[slug]">) {
  const track = getTrackBySlug((await params).slug);
  if (!track) notFound();

  const t = await getTranslations("tracks");
  const locale = await getLocale();
  const modules = getModules(track.slug);
  const upcoming = upcomingTopics(track);
  const title = localize(track.title, locale);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link href="/tracks" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        {t("allTracks")}
      </Link>

      <div className="space-y-2">
        <p className="font-mono text-xs font-medium text-accent">{track.code}</p>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted">{localize(track.description, locale)}</p>
        {modules.length > 0 ? (
          <SaveTrackOffline paths={[`/tracks/${track.slug}`, ...modules.flatMap((m) => m.lessons.map((l) => `/lessons/${l.slug}`))]} />
        ) : null}
      </div>

      {modules.length === 0 ? (
        <EmptyState icon={BookOpen} title={t("noLessonsTitle")} description={t("noLessonsBody")} />
      ) : (
        modules.map((module, moduleIndex) => (
          <Panel key={module.slug} aria-labelledby={`module-${module.slug}`}>
            <PanelHeader
              code={`M${String(moduleIndex + 1).padStart(2, "0")}`}
              title={<span id={`module-${module.slug}`}>{localize(module.title, locale)}</span>}
            />
            <PanelBody className="space-y-3 border-b border-line py-3">
              <LessonSetProgress
                lessonSlugs={module.lessons.map((lesson) => lesson.slug)}
                label={t("moduleProgress", { module: localize(module.title, locale) })}
              />
            </PanelBody>
            <ol className="divide-y divide-line">
              {module.lessons.map((lesson, lessonIndex) => (
                <li key={lesson.slug}>
                  <Link
                    href={`/lessons/${lesson.slug}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-raised"
                  >
                    <span className="w-6 font-mono text-xs text-subtle">{String(lessonIndex + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-fg">{localize(lesson.title, locale)}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                        <Clock aria-hidden="true" className="h-3 w-3" />
                        {t("minutes", { count: lesson.estimatedMinutes })}
                      </span>
                    </span>
                    <LessonStatusPill lessonSlug={lesson.slug} />
                  </Link>
                </li>
              ))}
            </ol>
          </Panel>
        ))
      )}

      {upcoming.length > 0 ? (
        <Panel aria-labelledby="upcoming-title">
          <PanelHeader
            code="NEXT"
            title={<span id="upcoming-title">{t("upcomingTitle")}</span>}
            description={t("upcomingBody")}
          />
          <ul className="flex flex-wrap gap-2 p-4">
            {upcoming.map((topic) => (
              <li key={topic.en} className="rounded-sm border border-line px-2 py-1 text-xs text-muted">
                {localize(topic, locale)}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
