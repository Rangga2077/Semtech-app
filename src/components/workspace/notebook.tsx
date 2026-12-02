"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Download, FilePlus2, FileText, LayoutTemplate, Save, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarkdownView } from "@/components/ui/markdown";
import { Panel } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { getResource } from "@/features/resources/library";
import { NEW_NOTE_DRAFT, noteDraftKey, sameNoteFields, type Draft, type NoteDraft, type NoteDraftFields } from "@/features/workspace/drafts";
import { fileNameFor, noteToMarkdown, notesToMarkdown } from "@/features/workspace/markdown-export";
import { LIMITS, type MutationFailure, type Note } from "@/features/workspace/types";
import { cn } from "@/lib/utils/cn";
import { DraftBanner, FailureMessage, SignInNotice, downloadText } from "./shared";
import { useDraftWriter } from "./use-draft-writer";
import { useWorkspace } from "./workspace-provider";

export interface NotebookLesson {
  slug: string;
  title: string;
  trackCode: string;
}

const NEW = "new";

export function Notebook({
  lessons,
  initialNoteId,
  startNew,
  newForLesson,
}: {
  lessons: NotebookLesson[];
  initialNoteId: string | null;
  startNew: boolean;
  newForLesson: string | null;
}) {
  const t = useTranslations("notebook");
  const { mode, ready, draftsReady, data, drafts } = useWorkspace();
  const [selected, setSelected] = useState<string | null>(startNew ? NEW : initialNoteId);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<{ id: string; at: number } | null>(null);

  const lessonTitle = useMemo(() => {
    const map = new Map(lessons.map((l) => [l.slug, l]));
    return (slug: string) => map.get(slug)?.title ?? null;
  }, [lessons]);

  if (mode === "signed-out") {
    return <SignInNotice next="/notebook" title={t("signInTitle")} body={t("signInBody")} />;
  }
  if (!ready || !draftsReady) return <div className="h-64 animate-pulse rounded-lg bg-raised" aria-busy="true" />;

  const tags = [...new Set(data.notes.flatMap((n) => n.tags))].sort();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = data.notes
    .filter((n) => !tag || n.tags.includes(tag))
    .filter((n) => words.every((w) => `${n.title} ${n.content} ${n.tags.join(" ")}`.toLowerCase().includes(w)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const note = selected && selected !== NEW ? (data.notes.find((n) => n.id === selected) ?? null) : null;
  const editing = selected === NEW || note !== null;
  const newDraft = drafts[NEW_NOTE_DRAFT]?.kind === "note" ? (drafts[NEW_NOTE_DRAFT] as NoteDraft) : undefined;

  // Unsaved edits are kept as drafts in this browser, so switching notes loses nothing.
  function select(id: string | null) {
    setSelected(id);
    window.history.replaceState(null, "", id && id !== NEW ? `/notebook?note=${id}` : "/notebook");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className={cn("min-w-0 space-y-3", editing && "hidden lg:block")}>
        <div className="flex gap-2">
          <Button variant="primary" size="sm" className="flex-1" onClick={() => select(NEW)}>
            <FilePlus2 aria-hidden="true" className="h-4 w-4" />
            {t("newNote")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={data.notes.length === 0}
            onClick={() => downloadText(`semtech-notebook-${new Date().toISOString().slice(0, 10)}.md`, notesToMarkdown(visible.length ? visible : data.notes, lessonTitle))}
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            {t("exportAll")}
          </Button>
        </div>
        <label className="relative block">
          <span className="sr-only">{t("search")}</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-9 w-full rounded-md border border-line-strong bg-sunken pl-9 pr-3 text-sm text-fg placeholder:text-subtle"
          />
        </label>
        {tags.length ? (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("tagFilter")}>
            {tags.map((tg) => (
              <button
                key={tg}
                type="button"
                aria-pressed={tag === tg}
                onClick={() => setTag(tag === tg ? null : tg)}
                className={cn("rounded-sm border px-2 py-0.5 font-mono text-[11px]", tag === tg ? "border-accent bg-accent-soft text-accent" : "border-line text-muted hover:text-fg")}
              >
                #{tg}
              </button>
            ))}
          </div>
        ) : null}
        <Panel aria-label={t("listLabel")}>
          {newDraft ? (
            <button
              type="button"
              onClick={() => select(NEW)}
              aria-current={selected === NEW ? "true" : undefined}
              className={cn("block w-full border-b border-line px-3 py-2 text-left", selected === NEW ? "bg-accent-soft" : "hover:bg-raised")}
            >
              <span className="block truncate text-sm text-fg">{newDraft.fields.title.trim() || t("untitled")}</span>
              <span className="mt-1 block">
                <DraftChip draft={newDraft} />
              </span>
            </button>
          ) : null}
          {visible.length === 0 ? (
            <p className="p-4 text-xs leading-relaxed text-muted">{data.notes.length === 0 ? t("empty") : t("noMatches")}</p>
          ) : (
            <ul className="max-h-[32rem] divide-y divide-line overflow-y-auto">
              {visible.map((n) => {
                const lesson = n.lessonSlug ? lessons.find((l) => l.slug === n.lessonSlug) : undefined;
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => select(n.id)}
                      aria-current={n.id === selected ? "true" : undefined}
                      className={cn("block w-full px-3 py-2 text-left", n.id === selected ? "bg-accent-soft" : "hover:bg-raised")}
                    >
                      <span className="flex items-center gap-2">
                        <span className="min-w-0 flex-1 truncate text-sm text-fg">{n.title}</span>
                        <DraftChip draft={drafts[noteDraftKey(n.id)]} />
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[11px] text-subtle">
                        {n.updatedAt.slice(0, 10)}
                        {lesson ? ` · ${lesson.trackCode}` : ""}
                        {n.tags.length ? ` · ${n.tags.map((x) => `#${x}`).join(" ")}` : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <p className="text-xs leading-relaxed text-subtle">{mode === "cloud" ? t("storageCloud") : t("storageDevice")}</p>
      </div>

      <div className={cn("min-w-0", !editing && "hidden lg:block")}>
        {editing ? (
          <NoteEditor
            key={selected ?? "none"}
            note={note}
            lessons={lessons}
            initialLessonSlug={selected === NEW ? newForLesson : null}
            lessonTitle={lessonTitle}
            savedAt={savedAt && savedAt.id === note?.id ? savedAt.at : null}
            onBack={() => select(null)}
            onSaved={(saved) => {
              setSavedAt({ id: saved.id, at: Date.now() });
              setSelected(saved.id);
              window.history.replaceState(null, "", `/notebook?note=${saved.id}`);
            }}
            onDeleted={() => {
              setSelected(null);
              window.history.replaceState(null, "", "/notebook");
            }}
          />
        ) : (
          <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line p-6 text-center">
            <FileText aria-hidden="true" className="h-6 w-6 text-subtle" />
            <p className="text-sm text-muted">{data.notes.length ? t("pickNote") : t("startHint")}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Small marker for a note that has edits kept in this browser. */
function DraftChip({ draft }: { draft: Draft | undefined }) {
  const t = useTranslations("workspace.drafts");
  if (!draft) return null;
  if (draft.conflict) return <StatusBadge tone="warning">{t("conflictBadge")}</StatusBadge>;
  if (draft.pending) return <StatusBadge tone="warning">{t("pendingBadge")}</StatusBadge>;
  return <StatusBadge tone="neutral">{t("draftBadge")}</StatusBadge>;
}

function savedFields(note: Note): NoteDraftFields {
  return { title: note.title, content: note.content, tagsText: note.tags.join(", "), lessonSlug: note.lessonSlug };
}

function NoteEditor({
  note,
  lessons,
  initialLessonSlug,
  lessonTitle,
  savedAt,
  onBack,
  onSaved,
  onDeleted,
}: {
  note: Note | null;
  lessons: NotebookLesson[];
  initialLessonSlug: string | null;
  lessonTitle: (slug: string) => string | null;
  savedAt: number | null;
  onBack: () => void;
  onSaved: (note: Note) => void;
  onDeleted: () => void;
}) {
  const t = useTranslations("notebook");
  const { mode, data, drafts, store } = useWorkspace();
  const key = noteDraftKey(note?.id ?? null);
  const draft = drafts[key]?.kind === "note" ? (drafts[key] as NoteDraft) : undefined;
  const saved: NoteDraftFields = note
    ? savedFields(note)
    : { title: initialLessonSlug ? (lessonTitle(initialLessonSlug) ?? "") : "", content: "", tagsText: "", lessonSlug: initialLessonSlug };
  const [fields, setFields] = useState<NoteDraftFields>(() => draft?.fields ?? saved);
  // Shown once: edits from an earlier visit were put back into the editor.
  const [restored, setRestored] = useState(() => Boolean(draft && !draft.pending && !draft.conflict && !sameNoteFields(draft.fields, saved)));
  const [view, setView] = useState<"write" | "preview">("write");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<MutationFailure | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const writer = useDraftWriter(store, key);

  const { title, content, tagsText, lessonSlug } = fields;
  const dirty = !note || !sameNoteFields(fields, saved);
  const meaningful = title.trim().length > 0 || content.trim().length > 0;
  const unsaved = dirty && meaningful;

  function buildDraft(next: NoteDraftFields): NoteDraft {
    const current = store.getSnapshot().drafts[key];
    return {
      kind: "note",
      key,
      noteId: note?.id ?? null,
      fields: next,
      base: current?.base ?? note?.updatedAt ?? null,
      savedAt: new Date().toISOString(),
      pending: current?.pending ?? false,
      conflict: current?.conflict ?? false,
    };
  }

  function change(patch: Partial<NoteDraftFields>) {
    const next = { ...fields, ...patch };
    setFields(next);
    const keep = note ? !sameNoteFields(next, saved) : next.title.trim().length > 0 || next.content.trim().length > 0;
    writer.schedule(keep ? buildDraft(next) : null);
  }

  async function save(expected?: string | null) {
    if (!title.trim()) {
      setFailure("invalid");
      return;
    }
    writer.flush();
    // "Keep mine" in a conflict: the learner chose to replace the stored version they have now seen.
    const d: NoteDraft = expected === undefined ? buildDraft(fields) : { ...buildDraft(fields), base: expected, conflict: false };
    store.putDraft(d);
    setBusy(true);
    setFailure(null);
    setRestored(false);
    const result = await store.saveNoteDraft(d);
    setBusy(false);
    if (result.ok) onSaved(result.data);
    // Conflicts and unreachable cloud are shown by the draft banner; the draft is kept either way.
    else if (result.reason !== "conflict" && result.reason !== "unavailable") setFailure(result.reason);
  }

  function discardChanges() {
    writer.schedule(null);
    writer.flush();
    setRestored(false);
    if (!note) return onDeleted();
    setFields(savedFields(note));
  }

  async function remove() {
    writer.schedule(null);
    writer.flush();
    if (!note) return onDeleted();
    setBusy(true);
    const result = await store.deleteNote(note.id);
    setBusy(false);
    if (result.ok || result.reason === "not-found") onDeleted();
    else setFailure(result.reason);
  }

  function insert(text: string) {
    const el = textRef.current;
    const start = el?.selectionStart ?? content.length;
    const end = el?.selectionEnd ?? content.length;
    const next = content.slice(0, start) + text + content.slice(end);
    change({ content: next.slice(0, LIMITS.noteContent) });
    setView("write");
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + text.length, start + text.length);
    });
  }

  function onKeyDown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      void save();
    }
  }

  const references = data.bookmarks.flatMap((b) => {
    if (b.kind === "resource") {
      const r = getResource(b.target);
      return r ? [{ key: b.target, label: r.title, markdown: `[${r.title}](${r.url}) (${r.publisher})` }] : [];
    }
    const title = lessonTitle(b.target);
    return title ? [{ key: b.target, label: title, markdown: `[${title}](/lessons/${b.target})` }] : [];
  });

  const status = busy
    ? t("saving")
    : draft?.pending || draft?.conflict
      ? ""
      : unsaved
        ? t("unsavedKept")
        : note
          ? savedAt
            ? mode === "cloud"
              ? t("savedCloud")
              : t("savedDevice")
            : t("upToDate")
          : "";

  return (
    <div className="space-y-4" onKeyDown={onKeyDown}>
      <Panel className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" className="lg:hidden" onClick={onBack}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            {t("back")}
          </Button>
          <p className="mr-auto text-xs text-subtle" aria-live="polite">{status}</p>
          {note ? (
            <Button variant="ghost" size="sm" onClick={() => downloadText(fileNameFor(note.title), noteToMarkdown(note, note.lessonSlug ? lessonTitle(note.lessonSlug) : null))}>
              <Download aria-hidden="true" className="h-3.5 w-3.5" />
              {t("export")}
            </Button>
          ) : null}
          {confirmDelete ? (
            <>
              <Button variant="danger" size="sm" disabled={busy} onClick={() => void remove()}>
                {note ? t("confirmDelete") : t("confirmDiscard")}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>{t("cancel")}</Button>
            </>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              {note ? t("delete") : t("discard")}
            </Button>
          )}
          <Button variant="primary" size="sm" disabled={busy || (!unsaved && Boolean(note) && !draft?.pending)} onClick={() => void save()}>
            <Save aria-hidden="true" className="h-3.5 w-3.5" />
            {t("save")}
          </Button>
        </div>

        <DraftBanner
          draft={draft}
          savedVersionAt={note?.updatedAt ?? null}
          restored={restored}
          busy={busy}
          onRetry={() => void save()}
          onLoadSaved={discardChanges}
          onKeepMine={() => void save(note?.updatedAt ?? null)}
          onDiscard={discardChanges}
        />
        <FailureMessage reason={failure} />

        <label className="block space-y-1">
          <span className="text-xs text-muted">{t("titleLabel")}</span>
          <input
            value={title}
            onChange={(e) => change({ title: e.target.value })}
            maxLength={LIMITS.noteTitle}
            required
            className="h-10 w-full rounded-md border border-line-strong bg-sunken px-3 text-sm font-medium text-fg"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block min-w-0 space-y-1">
            <span className="text-xs text-muted">{t("lessonLabel")}</span>
            <select
              value={lessonSlug ?? ""}
              onChange={(e) => change({ lessonSlug: e.target.value || null })}
              className="h-9 w-full min-w-0 rounded-md border border-line-strong bg-surface px-2 text-sm text-fg"
            >
              <option value="">{t("noLesson")}</option>
              {lessons.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.trackCode} · {l.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-0 space-y-1">
            <span className="text-xs text-muted">{t("tagsLabel")}</span>
            <input
              value={tagsText}
              onChange={(e) => change({ tagsText: e.target.value })}
              placeholder={t("tagsPlaceholder")}
              className="h-9 w-full rounded-md border border-line-strong bg-sunken px-3 text-sm text-fg placeholder:text-subtle"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label={t("viewLabel")} className="flex rounded-md border border-line-strong p-0.5">
            {(["write", "preview"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={cn("h-8 rounded-sm px-3 text-xs", view === v ? "bg-accent text-on-accent" : "text-muted hover:text-fg")}
              >
                {t(`views.${v}`)}
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" onClick={() => insert(t("template"))}>
            <LayoutTemplate aria-hidden="true" className="h-3.5 w-3.5" />
            {t("insertTemplate")}
          </Button>
          <span className="text-xs text-subtle">{t("formulaHint")}</span>
        </div>

        {view === "write" ? (
          <textarea
            ref={textRef}
            value={content}
            onChange={(e) => change({ content: e.target.value })}
            maxLength={LIMITS.noteContent}
            rows={18}
            aria-label={t("contentLabel")}
            placeholder={t("contentPlaceholder")}
            className="block w-full resize-y rounded-md border border-line-strong bg-sunken px-3 py-2 font-mono text-sm leading-relaxed text-fg placeholder:text-subtle"
          />
        ) : (
          <div className="min-h-72 rounded-md border border-line bg-sunken px-4 py-3 text-sm leading-relaxed text-fg">
            {content.trim() ? <MarkdownView text={content} /> : <p className="text-muted">{t("previewEmpty")}</p>}
          </div>
        )}
      </Panel>

      <Panel className="p-4" aria-labelledby="refs-title">
        <h2 id="refs-title" className="text-sm font-semibold text-fg">{t("referencesTitle")}</h2>
        {references.length === 0 ? (
          <p className="mt-1 text-xs leading-relaxed text-muted">{t("referencesEmpty")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {references.map((ref) => (
              <li key={ref.key} className="flex items-center gap-2 py-1.5 text-sm">
                <span className="min-w-0 flex-1 truncate text-fg">{ref.label}</span>
                <Button variant="ghost" size="sm" onClick={() => insert(`${ref.markdown}\n`)}>
                  {t("insertLink")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
