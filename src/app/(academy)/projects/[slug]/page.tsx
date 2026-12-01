import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Clock, ShieldAlert } from "lucide-react";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { ProjectWorkspace } from "@/components/workspace/project-workspace";
import { getTrackBySlug } from "@/data/curriculum/tracks";
import { getProject } from "@/data/projects/projects";
import { getSimulation } from "@/data/simulations/catalog";
import { getLessonContext } from "@/features/curriculum/catalog";
import { localize } from "@/types/content";

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: `${project.code} ${localize(project.title, await getLocale())}` };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const t = await getTranslations("projects");
  const locale = await getLocale();
  const track = getTrackBySlug(project.trackSlug);
  const L = (text: { en: string; id: string }) => localize(text, locale);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <nav aria-label={t("breadcrumb")} className="text-xs text-muted">
        <Link href="/projects" className="hover:text-fg">{t("title")}</Link> / <span className="text-fg">{project.code}</span>
      </nav>
      <header className="space-y-2">
        <p className="font-mono text-xs font-medium text-accent">
          {project.code}
          {track ? ` · ${track.code} ${L(track.title)}` : ""}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">{L(project.title)}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">{L(project.summary)}</p>
        <p className="inline-flex items-center gap-1 text-xs text-subtle">
          <Clock aria-hidden="true" className="h-3.5 w-3.5" />
          {t("hours", { count: project.estimatedHours })}
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="min-w-0 space-y-5">
          {project.safety ? (
            <p className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning-soft p-3 text-sm leading-relaxed text-fg">
              <ShieldAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              {L(project.safety)}
            </p>
          ) : null}

          <Panel aria-labelledby="obj-title">
            <PanelHeader code="OBJ" title={<span id="obj-title">{t("objectives")}</span>} />
            <PanelBody>
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-fg">
                {project.objectives.map((o) => (
                  <li key={o.en}>{L(o)}</li>
                ))}
              </ul>
            </PanelBody>
          </Panel>

          <Panel aria-labelledby="pre-title">
            <PanelHeader code="PRE" title={<span id="pre-title">{t("prerequisites")}</span>} />
            <PanelBody className="space-y-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-subtle">{t("lessons")}</p>
                <ul className="mt-1 space-y-1">
                  {project.prerequisites.lessons.map((slug) => {
                    const lesson = getLessonContext(slug)?.lesson;
                    return lesson ? (
                      <li key={slug}>
                        <Link href={`/lessons/${slug}`} className="text-accent hover:underline">{L(lesson.title)}</Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-subtle">{t("simulators")}</p>
                <ul className="mt-1 space-y-1">
                  {project.prerequisites.simulations.map((slug) => {
                    const sim = getSimulation(slug);
                    return sim ? (
                      <li key={slug}>
                        <Link href={`/simulations/${slug}`} className="text-accent hover:underline">{L(sim.title)}</Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            </PanelBody>
          </Panel>

          <Panel aria-labelledby="ins-title">
            <PanelHeader code="INS" title={<span id="ins-title">{t("instructions")}</span>} />
            <PanelBody>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-fg">
                {project.instructions.map((step) => (
                  <li key={step.en}>{L(step)}</li>
                ))}
              </ol>
            </PanelBody>
          </Panel>

          <Panel aria-labelledby="exp-title">
            <PanelHeader code="EXP" title={<span id="exp-title">{t("expectedResults")}</span>} />
            <PanelBody>
              <details className="group">
                <summary className="cursor-pointer text-sm font-medium text-accent">{t("showExpected")}</summary>
                <p className="mt-2 text-xs text-muted">{t("expectedHint")}</p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-fg">
                  {project.expectedResults.map((r) => (
                    <li key={r.en}>{L(r)}</li>
                  ))}
                </ul>
              </details>
            </PanelBody>
          </Panel>

          <Panel aria-labelledby="rub-title">
            <PanelHeader code="RUB" title={<span id="rub-title">{t("rubric")}</span>} description={t("rubricHint")} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-subtle">
                    <th scope="col" className="px-4 py-2 font-medium">{t("criterion")}</th>
                    <th scope="col" className="px-3 py-2 font-medium">{t("levels.beginning")}</th>
                    <th scope="col" className="px-3 py-2 font-medium">{t("levels.developing")}</th>
                    <th scope="col" className="px-3 py-2 font-medium">{t("levels.proficient")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {project.rubric.map((row) => (
                    <tr key={row.criterion.en} className="align-top">
                      <th scope="row" className="px-4 py-2 font-medium text-fg">{L(row.criterion)}</th>
                      {row.levels.map((level) => (
                        <td key={level.en} className="px-3 py-2 leading-relaxed text-muted">{L(level)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        <div className="min-w-0">
          <ProjectWorkspace slug={project.slug} />
        </div>
      </div>
    </div>
  );
}
