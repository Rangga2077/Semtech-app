import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { BookOpen, ChevronLeft, FlaskConical } from "lucide-react";
import { SimulationView } from "@/components/simulations/simulation-view";
import { getSimulation } from "@/data/simulations/catalog";
import { getLessonContext } from "@/features/curriculum/catalog";
import { localize } from "@/types/content";

export async function generateMetadata({ params }: PageProps<"/simulations/[slug]">): Promise<Metadata> {
  const sim = getSimulation((await params).slug);
  return sim ? { title: localize(sim.title, await getLocale()) } : {};
}

export default async function SimulationPage({ params }: PageProps<"/simulations/[slug]">) {
  const sim = getSimulation((await params).slug);
  if (!sim) notFound();
  const t = await getTranslations("simulations");
  const locale = await getLocale();
  const related = sim.relatedLessons.flatMap((slug) => {
    const context = getLessonContext(slug);
    return context ? [{ slug, title: localize(context.lesson.title, locale) }] : [];
  });

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <Link href="/simulations" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        {t("allSimulations")}
      </Link>
      <div>
        <p className="font-mono text-xs font-medium text-accent">{sim.code}</p>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{localize(sim.title, locale)}</h1>
        <p className="mt-0.5 max-w-3xl text-sm text-muted">{localize(sim.summary, locale)}</p>
      </div>

      <SimulationView slug={sim.slug} />

      <div className="grid gap-4 md:grid-cols-2">
        <p className="flex items-start gap-2 rounded-md border border-line bg-surface p-3 text-xs leading-relaxed text-muted">
          <FlaskConical aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-subtle" />
          {t("disclaimer")}
        </p>
        {related.length ? (
          <div className="rounded-md border border-line bg-surface p-3">
            <p className="flex items-center gap-2 text-xs font-medium text-fg">
              <BookOpen aria-hidden="true" className="h-4 w-4 text-subtle" />
              {t("relatedLessons")}
            </p>
            <ul className="mt-2 space-y-1">
              {related.map((lesson) => (
                <li key={lesson.slug}>
                  <Link href={`/lessons/${lesson.slug}`} className="text-sm text-accent underline-offset-4 hover:underline">
                    {lesson.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
