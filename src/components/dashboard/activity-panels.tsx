import { getLocale, getTranslations } from "next-intl/server";
import { NotebookPen } from "lucide-react";
import { lessonIndex } from "@/features/curriculum/catalog";
import { QuizSummary } from "./quiz-summary";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { projects } from "@/data/projects/projects";
import type { LearnerSnapshot } from "@/features/progress/learner-snapshot";
import { localize } from "@/types/content";

export async function ProjectsPanel({ snapshot }: { snapshot: LearnerSnapshot }) {
  const t = await getTranslations("dashboard.projects");
  const locale = await getLocale();
  return (
    <Panel aria-labelledby="projects-title">
      <PanelHeader code="PRJ" title={<span id="projects-title">{t("title")}</span>} />
      <ul className="divide-y divide-line">
        {projects.map((project) => (
          <li key={project.slug} className="flex items-center gap-3 px-4 py-2.5">
            <span className="font-mono text-xs text-subtle">{project.code}</span>
            <span className="min-w-0 flex-1 truncate text-sm text-fg">{localize(project.title, locale)}</span>
            {snapshot.projectStates[project.slug] ? null : <StatusBadge tone="neutral">{t("notStarted")}</StatusBadge>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export async function QuizPanel() {
  const t = await getTranslations("dashboard.quizzes");
  return (
    <Panel aria-labelledby="quiz-title">
      <PanelHeader code="QZ" title={<span id="quiz-title">{t("title")}</span>} />
      <PanelBody>
        <QuizSummary lessons={[...lessonIndex]} />
      </PanelBody>
    </Panel>
  );
}

export async function RecentNotesPanel({ snapshot }: { snapshot: LearnerSnapshot }) {
  const t = await getTranslations("dashboard.notes");
  return (
    <Panel aria-labelledby="notes-title">
      <PanelHeader code="NB" title={<span id="notes-title">{t("title")}</span>} />
      <PanelBody>
        {snapshot.recentNotes.length === 0 ? (
          <EmptyState icon={NotebookPen} title={t("emptyTitle")} description={t("emptyBody")} />
        ) : (
          <ul className="space-y-2">
            {snapshot.recentNotes.map((note) => (
              <li key={note.id} className="truncate text-sm text-fg">
                {note.title}
              </li>
            ))}
          </ul>
        )}
      </PanelBody>
    </Panel>
  );
}
