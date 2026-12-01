import type { ProjectDefinition } from "@/data/projects/projects";
import type { Locale } from "@/lib/i18n/config";
import type { Note, ProjectWork } from "./types";

/** Plain Markdown exports for notes and projects. Pure: the caller downloads the text. */

export function noteToMarkdown(note: Note, lessonTitle: string | null): string {
  const meta = [
    lessonTitle ? `Lesson: ${lessonTitle}` : null,
    note.tags.length ? `Tags: ${note.tags.map((t) => `#${t.replace(/\s+/g, "-")}`).join(" ")}` : null,
    `Updated: ${note.updatedAt.slice(0, 10)}`,
  ].filter(Boolean);
  return `# ${note.title}\n\n${meta.map((m) => `> ${m}`).join("\n")}\n\n${note.content.trim()}\n`;
}

export function notesToMarkdown(notes: Note[], lessonTitle: (slug: string) => string | null): string {
  const header = `# Engineering notebook\n\nExported ${new Date().toISOString().slice(0, 10)} · ${notes.length} notes\n`;
  return [header, ...notes.map((n) => noteToMarkdown(n, n.lessonSlug ? lessonTitle(n.lessonSlug) : null).replace(/^# /, "## "))].join("\n---\n\n");
}

export interface ProjectExportLabels {
  objectives: string;
  tasks: string;
  work: string;
  reflection: string;
  status: string;
  statusValue: string;
}

export function projectToMarkdown(project: ProjectDefinition, work: ProjectWork | null, locale: Locale, labels: ProjectExportLabels): string {
  const done = new Set(work?.completedTasks ?? []);
  const lines = [
    `# ${project.code} · ${project.title[locale]}`,
    "",
    `> ${labels.status}: ${labels.statusValue}${work?.submittedAt ? ` (${work.submittedAt.slice(0, 10)})` : ""}`,
    "",
    project.summary[locale],
    "",
    `## ${labels.objectives}`,
    "",
    ...project.objectives.map((o) => `- ${o[locale]}`),
    "",
    `## ${labels.tasks}`,
    "",
    ...project.tasks.map((task) => `- [${done.has(task.id) ? "x" : " "}] ${task.text[locale]}`),
    "",
    `## ${labels.work}`,
    "",
    (work?.work ?? "").trim(),
    "",
    `## ${labels.reflection}`,
    "",
    (work?.reflection ?? "").trim(),
    "",
  ];
  return lines.join("\n");
}

/** Safe file name from a title: "Ohm's law / notes" → "ohm-s-law-notes". */
export function fileNameFor(title: string): string {
  const base = title.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return `${base || "export"}.md`;
}
