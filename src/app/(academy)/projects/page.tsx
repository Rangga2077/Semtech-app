import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronRight, Clock } from "lucide-react";
import { Panel } from "@/components/ui/panel";
import { ProjectStatusBadge } from "@/components/workspace/project-workspace";
import { projects } from "@/data/projects/projects";
import { localize } from "@/types/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("projects");
  return { title: t("title") };
}

export default async function ProjectsPage() {
  const t = await getTranslations("projects");
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-fg">{t("title")}</h1>
        <p className="mt-0.5 text-sm text-muted">{t("subtitle")}</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.slug} className="min-w-0">
            <Panel className="h-full transition-colors hover:border-line-strong">
              <Link href={`/projects/${project.slug}`} className="flex h-full flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium text-accent">{project.code}</p>
                    <h2 className="mt-0.5 text-base font-semibold text-fg">{localize(project.title, locale)}</h2>
                  </div>
                  <ChevronRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-subtle" />
                </div>
                <p className="text-sm leading-relaxed text-muted">{localize(project.summary, locale)}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-xs text-subtle">
                    <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                    {t("hours", { count: project.estimatedHours })} · {t("taskCount", { count: project.tasks.length })}
                  </span>
                  <ProjectStatusBadge slug={project.slug} />
                </div>
              </Link>
            </Panel>
          </li>
        ))}
      </ul>
    </div>
  );
}
