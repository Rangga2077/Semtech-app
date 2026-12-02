import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Bot, ChevronLeft, ChevronRight, Clock, GraduationCap, NotebookPen } from "lucide-react";
import { OfflineAvailability } from "@/components/pwa/save-offline";
import { BookmarkButton } from "@/components/workspace/shared";
import { LessonProgressHeader, LessonReadingTracker, MarkCompleteButton } from "@/components/learning/lesson-progress-controls";
import { LessonView } from "@/components/learning/lesson-view";
import { getLessonContext } from "@/features/curriculum/catalog";
import { sectionAnchor, sectionsOf } from "@/features/curriculum/types";
import { localize } from "@/types/content";

export async function generateMetadata({ params }: PageProps<"/lessons/[slug]">): Promise<Metadata> {
  const context = getLessonContext((await params).slug);
  if (!context) return {};
  return { title: localize(context.lesson.title, await getLocale()) };
}

export default async function LessonPage({ params }: PageProps<"/lessons/[slug]">) {
  const context = getLessonContext((await params).slug);
  if (!context) notFound();

  const { lesson, track, module, previous, next } = context;
  const t = await getTranslations("lesson");
  const locale = await getLocale();

  const toc = (
    <ol className="space-y-0.5 text-sm">
      {sectionsOf(lesson).map((section) => (
        <li key={section}>
          <a href={`#${sectionAnchor(section)}`} className="block rounded-sm px-2 py-1.5 text-muted hover:bg-raised hover:text-fg">
            {t(`sections.${section}`)}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="mx-auto max-w-6xl">
      <LessonReadingTracker lessonSlug={lesson.slug} />

      <nav aria-label={t("breadcrumb")} className="mb-4 flex flex-wrap items-center gap-1 text-xs text-muted">
        <Link href="/tracks" className="hover:text-fg">{t("tracks")}</Link>
        <ChevronRight aria-hidden="true" className="h-3 w-3" />
        <Link href={`/tracks/${track.slug}`} className="hover:text-fg">
          <span className="font-mono text-accent">{track.code}</span> {localize(track.title, locale)}
        </Link>
        <ChevronRight aria-hidden="true" className="h-3 w-3" />
        <span>{localize(module.title, locale)}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="min-w-0 space-y-6">
          <header className="space-y-3">
            <h1 className="text-2xl font-semibold tracking-tight text-fg">{localize(lesson.title, locale)}</h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
                {t(`difficulty.${lesson.difficulty}`)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                {t("minutes", { count: lesson.estimatedMinutes })}
              </span>
              <Link href={`/tutor?lesson=${lesson.slug}`} className="inline-flex items-center gap-1 text-accent hover:underline">
                <Bot aria-hidden="true" className="h-3.5 w-3.5" />
                {t("askTutor")}
              </Link>
              <Link href={`/notebook?new=1&lesson=${lesson.slug}`} className="inline-flex items-center gap-1 text-accent hover:underline">
                <NotebookPen aria-hidden="true" className="h-3.5 w-3.5" />
                {t("addNote")}
              </Link>
              <BookmarkButton kind="lesson" target={lesson.slug} label={localize(lesson.title, locale)} />
              <OfflineAvailability path={`/lessons/${lesson.slug}`} />
            </p>
            <LessonProgressHeader lessonSlug={lesson.slug} />
            <details className="rounded-md border border-line bg-surface p-3 lg:hidden">
              <summary className="cursor-pointer text-sm font-medium text-fg">{t("contents")}</summary>
              <div className="mt-2">{toc}</div>
            </details>
          </header>

          <LessonView lesson={lesson} locale={locale} />

          <footer className="space-y-5 border-t border-line pt-6">
            <MarkCompleteButton lessonSlug={lesson.slug} />
            <nav aria-label={t("lessonNavigation")} className="grid gap-3 sm:grid-cols-2">
              {previous ? (
                <Link href={`/lessons/${previous.slug}`} className="rounded-md border border-line p-3 hover:border-line-strong">
                  <span className="flex items-center gap-1 text-xs text-subtle">
                    <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
                    {t("previous")}
                  </span>
                  <span className="mt-1 block text-sm text-fg">{localize(previous.title, locale)}</span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link href={`/lessons/${next.slug}`} className="rounded-md border border-line p-3 text-right hover:border-line-strong">
                  <span className="flex items-center justify-end gap-1 text-xs text-subtle">
                    {t("next")}
                    <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 block text-sm text-fg">{localize(next.title, locale)}</span>
                </Link>
              ) : null}
            </nav>
          </footer>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-2">
            <p className="px-2 font-mono text-[11px] uppercase tracking-wider text-subtle">{t("contents")}</p>
            {toc}
          </div>
        </aside>
      </div>
    </div>
  );
}
