"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, Download, RotateCcw, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarkdownView } from "@/components/ui/markdown";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { getProject, projects } from "@/data/projects/projects";
import { fileNameFor, projectToMarkdown } from "@/features/workspace/markdown-export";
import { projectDraftKey, sameProjectFields, type ProjectDraft, type ProjectDraftFields } from "@/features/workspace/drafts";
import { LIMITS, type MutationFailure, type ProjectStatus, type ProjectWork } from "@/features/workspace/types";
import { cn } from "@/lib/utils/cn";
import { DraftBanner, FailureMessage, SignInNotice, downloadText } from "./shared";
import { useDraftWriter } from "./use-draft-writer";
import { useWorkspace } from "./workspace-provider";

export type ProjectState = "not-started" | "in-progress" | "submitted";

export function projectState(work: ProjectWork | undefined): ProjectState {
  if (!work) return "not-started";
  return work.status === "submitted" ? "submitted" : "in-progress";
}

const stateTone = { "not-started": "neutral", "in-progress": "info", submitted: "success" } as const;

/** Status chip for project cards and the dashboard. */
export function ProjectStatusBadge({ slug }: { slug: string }) {
  const t = useTranslations("projects");
  const { ready, data } = useWorkspace();
  if (!ready) return null;
  const work = data.projects[slug];
  const state = projectState(work);
  const total = getProject(slug)?.tasks.length ?? 0;
  return (
    <span className="inline-flex items-center gap-2">
      {state === "in-progress" ? <span className="numeric font-mono text-xs text-muted">{work!.completedTasks.length}/{total}</span> : null}
      <StatusBadge tone={stateTone[state]}>{t(`states.${state}`)}</StatusBadge>
    </span>
  );
}

export function ProjectWorkspace({ slug }: { slug: string }) {
  const t = useTranslations("projects");
  const { mode, ready, draftsReady, data } = useWorkspace();
  const [lastSave, setLastSave] = useState<string | null>(null);
  if (mode === "signed-out") return <SignInNotice next={`/projects/${slug}`} title={t("signInTitle")} body={t("signInBody")} />;
  if (!ready || !draftsReady) return <div className="h-64 animate-pulse rounded-lg bg-raised" aria-busy="true" />;
  const work = data.projects[slug];
  // Remount when the stored version changes elsewhere (e.g. another tab), so the editor starts from it.
  return <Editor key={work?.updatedAt ?? "new"} slug={slug} saved={work ?? null} justSaved={Boolean(work && lastSave === work.updatedAt)} onSaved={setLastSave} />;
}

function Editor({ slug, saved, justSaved, onSaved }: { slug: string; saved: ProjectWork | null; justSaved: boolean; onSaved: (updatedAt: string) => void }) {
  const t = useTranslations("projects");
  const locale = useLocale() === "id" ? "id" : "en";
  const { mode, drafts, store } = useWorkspace();
  const project = getProject(slug) ?? projects[0]!;
  const key = projectDraftKey(slug);
  const draft = drafts[key]?.kind === "project" ? (drafts[key] as ProjectDraft) : undefined;
  const savedFields: ProjectDraftFields = saved
    ? { completedTasks: saved.completedTasks, work: saved.work, reflection: saved.reflection, status: saved.status }
    : { completedTasks: [], work: project.submissionTemplate[locale], reflection: "", status: "draft" };
  const start = draft?.fields ?? savedFields;
  const [done, setDone] = useState<Set<string>>(new Set(start.completedTasks));
  const [work, setWork] = useState(start.work);
  const [reflection, setReflection] = useState(start.reflection);
  const [restored, setRestored] = useState(() => Boolean(draft && !draft.pending && !draft.conflict && !sameProjectFields(draft.fields, savedFields)));
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<MutationFailure | null>(null);
  const writer = useDraftWriter(store, key);

  const status: ProjectStatus = saved?.status ?? "draft";
  const current = (patch: Partial<ProjectDraftFields> = {}): ProjectDraftFields => ({
    completedTasks: project.tasks.filter((task) => done.has(task.id)).map((task) => task.id),
    work,
    reflection,
    status,
    ...patch,
  });
  const dirty = !sameProjectFields(current(), savedFields);

  function buildDraft(fields: ProjectDraftFields): ProjectDraft {
    const existing = store.getSnapshot().drafts[key];
    return {
      kind: "project",
      key,
      projectSlug: slug,
      fields,
      base: existing?.base ?? saved?.updatedAt ?? null,
      savedAt: new Date().toISOString(),
      pending: existing?.pending ?? false,
      conflict: existing?.conflict ?? false,
    };
  }

  /** Keep edits in this browser as a draft until a save of exactly this content is confirmed. */
  function remember(fields: ProjectDraftFields) {
    writer.schedule(sameProjectFields(fields, savedFields) ? null : buildDraft(fields));
  }

  async function save(nextStatus: ProjectStatus = status, expected?: string | null) {
    writer.flush();
    const fields = current({ status: nextStatus });
    // "Keep mine" in a conflict: the learner chose to replace the stored version they have now seen.
    const d: ProjectDraft = expected === undefined ? buildDraft(fields) : { ...buildDraft(fields), base: expected, conflict: false };
    store.putDraft(d);
    setBusy(true);
    setFailure(null);
    setRestored(false);
    const result = await store.saveProjectDraft(d);
    setBusy(false);
    if (result.ok) onSaved(result.data.updatedAt);
    // Conflicts and an unreachable cloud are shown by the draft banner; the draft is kept either way.
    else if (result.reason !== "conflict" && result.reason !== "unavailable") setFailure(result.reason);
  }

  function discardChanges() {
    writer.schedule(null);
    writer.flush();
    setRestored(false);
    setDone(new Set(savedFields.completedTasks));
    setWork(savedFields.work);
    setReflection(savedFields.reflection);
  }

  const toggle = (id: string) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDone(next);
    remember(current({ completedTasks: project.tasks.filter((task) => next.has(task.id)).map((task) => task.id) }));
  };

  const statusText = busy ? t("saving") : draft?.pending || draft?.conflict ? "" : dirty ? t("unsavedKept") : saved ? (justSaved ? (mode === "cloud" ? t("savedCloud") : t("savedDevice")) : t("upToDate")) : t("notStartedHint");
  const allDone = done.size === project.tasks.length;

  return (
    <div className="space-y-5">
      <Panel aria-labelledby="tasks-title">
        <PanelHeader
          code="TSK"
          title={<span id="tasks-title">{t("tasksTitle")}</span>}
          action={<StatusBadge tone={stateTone[projectState(saved ?? undefined)]}>{t(`states.${projectState(saved ?? undefined)}`)}</StatusBadge>}
        />
        <PanelBody className="space-y-3">
          <ProgressBar value={(done.size / project.tasks.length) * 100} label={t("tasksProgress", { done: done.size, total: project.tasks.length })} />
          <ul className="space-y-1">
            {project.tasks.map((task) => (
              <li key={task.id}>
                <label className={cn("flex cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-raised", done.has(task.id) ? "text-muted" : "text-fg")}>
                  <input type="checkbox" checked={done.has(task.id)} onChange={() => toggle(task.id)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]" />
                  <span className={cn(done.has(task.id) && "line-through decoration-line-strong")}>{task.text[locale]}</span>
                </label>
              </li>
            ))}
          </ul>
        </PanelBody>
      </Panel>

      <Panel aria-labelledby="work-title">
        <PanelHeader
          code="SUB"
          title={<span id="work-title">{t("workTitle")}</span>}
          description={t("workDescription")}
          action={
            <Button variant="ghost" size="sm" onClick={() => setPreview((p) => !p)} aria-pressed={preview}>
              {preview ? t("edit") : t("preview")}
            </Button>
          }
        />
        <PanelBody>
          {preview ? (
            <div className="min-h-64 rounded-md border border-line bg-sunken px-4 py-3 text-sm leading-relaxed text-fg">
              <MarkdownView text={work} />
            </div>
          ) : (
            <textarea
              value={work}
              onChange={(e) => {
                setWork(e.target.value);
                remember(current({ work: e.target.value }));
              }}
              maxLength={LIMITS.projectWork}
              rows={20}
              aria-label={t("workTitle")}
              className="block w-full resize-y rounded-md border border-line-strong bg-sunken px-3 py-2 font-mono text-sm leading-relaxed text-fg"
            />
          )}
        </PanelBody>
      </Panel>

      <Panel aria-labelledby="refl-title">
        <PanelHeader code="RFL" title={<span id="refl-title">{t("reflectionTitle")}</span>} />
        <PanelBody className="space-y-3">
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
            {project.reflection.map((q) => (
              <li key={q.en}>{q[locale]}</li>
            ))}
          </ul>
          <textarea
            value={reflection}
            onChange={(e) => {
              setReflection(e.target.value);
              remember(current({ reflection: e.target.value }));
            }}
            maxLength={LIMITS.reflection}
            rows={6}
            aria-label={t("reflectionTitle")}
            placeholder={t("reflectionPlaceholder")}
            className="block w-full resize-y rounded-md border border-line-strong bg-sunken px-3 py-2 text-sm leading-relaxed text-fg placeholder:text-subtle"
          />
        </PanelBody>
      </Panel>

      <div className="sticky bottom-20 z-10 space-y-2 rounded-lg border border-line bg-surface/95 p-3 backdrop-blur lg:bottom-4">
        <DraftBanner
          draft={draft}
          savedVersionAt={saved?.updatedAt ?? null}
          restored={restored}
          busy={busy}
          onRetry={() => void save(draft?.fields.status ?? status)}
          onLoadSaved={discardChanges}
          onKeepMine={() => void save(draft?.fields.status ?? status, saved?.updatedAt ?? null)}
          onDiscard={discardChanges}
        />
        <FailureMessage reason={failure} />
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-auto text-xs text-subtle" aria-live="polite">{statusText}</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              downloadText(
                fileNameFor(`${project.code} ${project.title[locale]}`),
                projectToMarkdown(project, { projectSlug: slug, completedTasks: [...done], work, reflection, status, submittedAt: saved?.submittedAt ?? null, updatedAt: saved?.updatedAt ?? "" }, locale, {
                  objectives: t("objectives"),
                  tasks: t("tasksTitle"),
                  work: t("workTitle"),
                  reflection: t("reflectionTitle"),
                  status: t("status"),
                  statusValue: t(`states.${projectState(saved ?? undefined)}`),
                }),
              )
            }
          >
            <Download aria-hidden="true" className="h-3.5 w-3.5" />
            {t("export")}
          </Button>
          {status === "submitted" ? (
            <Button variant="secondary" size="sm" disabled={busy} onClick={() => void save("draft")}>
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              {t("reopen")}
            </Button>
          ) : (
            <Button variant="secondary" size="sm" disabled={busy} onClick={() => void save("submitted")} title={allDone ? undefined : t("submitHint")}>
              <Send aria-hidden="true" className="h-3.5 w-3.5" />
              {t("submit")}
            </Button>
          )}
          <Button variant="primary" size="sm" disabled={busy || (!dirty && !draft?.pending)} onClick={() => void save()}>
            <Save aria-hidden="true" className="h-3.5 w-3.5" />
            {t("save")}
          </Button>
        </div>
        {status === "submitted" ? (
          <p className="flex items-center gap-1.5 text-xs text-success">
            <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
            {t("submittedNote", { date: saved?.submittedAt?.slice(0, 10) ?? "" })}
          </p>
        ) : null}
      </div>
    </div>
  );
}
