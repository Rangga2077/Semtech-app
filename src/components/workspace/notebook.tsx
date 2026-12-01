"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Download, FilePlus2, FileText, LayoutTemplate, Save, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarkdownView } from "@/components/ui/markdown";
import { Panel } from "@/components/ui/panel";
import { getResource } from "@/features/resources/library";
import { fileNameFor, noteToMarkdown, notesToMarkdown } from "@/features/workspace/markdown-export";
import { LIMITS, parseTags, type MutationFailure, type Note } from "@/features/workspace/types";
import { cn } from "@/lib/utils/cn";
import { FailureMessage, SignInNotice, downloadText } from "./shared";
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
  const { mode, ready, data } = useWorkspace();
  const [selected, setSelected] = useState<string | null>(startNew ? NEW : initialNoteId);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<{ id: string; at: number } | null>(null);
  const dirtyRef = useRef(false);

  const lessonTitle = useMemo(() => {
    const map = new Map(lessons.map((l) => [l.slug, l]));
    return (slug: string) => map.get(slug)?.title ?? null;
  }, [lessons]);

  if (mode === "signed-out") {
    return <SignInNotice next="/notebook" title={t("signInTitle")} body={t("signInBody")} />;
  }
  if (!ready) return <div className="h-64 animate-pulse rounded-lg bg-raised" aria-busy="true" />;

  const tags = [...new Set(data.notes.flatMap((n) => n.tags))].sort();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = data.notes
    .filter((n) => !tag || n.tags.includes(tag))
    .filter((n) => words.every((w) => `${n.title} ${n.content} ${n.tags.join(" ")}`.toLowerCase().includes(w)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const note = selected && selected !== NEW ? (data.notes.find((n) => n.id === selected) ?? null) : null;
  const editing = selected === NEW || note !== null;

  function select(id: string | null) {
    if (dirtyRef.current && !window.confirm(t("discardConfirm"))) return;
    dirtyRef.current = false;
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
                      <span className="block truncate text-sm text-fg">{n.title}</span>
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
            dirtyRef={dirtyRef}
            savedAt={savedAt && savedAt.id === note?.id ? savedAt.at : null}
            onBack={() => select(null)}
            onSaved={(saved) => {
              dirtyRef.current = false;
              setSavedAt({ id: saved.id, at: Date.now() });
              setSelected(saved.id);
              window.history.replaceState(null, "", `/notebook?note=${saved.id}`);
            }}
            onDeleted={() => {
              dirtyRef.current = false;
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

function NoteEditor({
  note,
  lessons,
  initialLessonSlug,
  lessonTitle,
  dirtyRef,
  savedAt,
  onBack,
  onSaved,
  onDeleted,
}: {
  note: Note | null;
  lessons: NotebookLesson[];
  initialLessonSlug: string | null;
  lessonTitle: (slug: string) => string | null;
  dirtyRef: RefObject<boolean>;
  savedAt: number | null;
  onBack: () => void;
  onSaved: (note: Note) => void;
  onDeleted: () => void;
}) {
  const t = useTranslations("notebook");
  const { mode, data, store } = useWorkspace();
  const [title, setTitle] = useState(note?.title ?? (initialLessonSlug ? (lessonTitle(initialLessonSlug) ?? "") : ""));
  const [content, setContent] = useState(note?.content ?? "");
  const [tagsText, setTagsText] = useState(note?.tags.join(", ") ?? "");
  const [lessonSlug, setLessonSlug] = useState<string | null>(note?.lessonSlug ?? initialLessonSlug);
  const [base, setBase] = useState<string | null>(note?.updatedAt ?? null);
  const [view, setView] = useState<"write" | "preview">("write");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<MutationFailure | null>(null);
  const [conflict, setConflict] = useState<Note | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const dirty =
    !note ||
    title !== note.title ||
    content !== note.content ||
    parseTags(tagsText).join(",") !== note.tags.join(",") ||
    lessonSlug !== note.lessonSlug;
  const meaningful = title.trim().length > 0 || content.trim().length > 0;
  const unsaved = dirty && meaningful;

  // Remember unsaved changes for the parent's "discard?" check, and warn before closing the tab.
  useEffect(() => {
    dirtyRef.current = unsaved;
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved, dirtyRef]);

  async function save(expected: string | null = base) {
    if (!title.trim()) {
      setFailure("invalid");
      return;
    }
    setBusy(true);
    setFailure(null);
    const result = await store.saveNote({ id: note?.id, title, content, tags: parseTags(tagsText), lessonSlug, expectedUpdatedAt: note ? expected : null });
    setBusy(false);
    if (result.ok) {
      setConflict(null);
      setBase(result.data.updatedAt);
      onSaved(result.data);
    } else if (result.reason === "conflict" && result.latest) {
      setConflict(result.latest);
    } else {
      setFailure(result.reason);
    }
  }

  async function remove() {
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
    setContent(next.slice(0, LIMITS.noteContent));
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
    : unsaved
      ? t("unsaved")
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
              <Button variant="danger" size="sm" disabled={busy} onClick={() => void remove()}>{t("confirmDelete")}</Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>{t("cancel")}</Button>
            </>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              {note ? t("delete") : t("discard")}
            </Button>
          )}
          <Button variant="primary" size="sm" disabled={busy || (!unsaved && Boolean(note))} onClick={() => void save()}>
            <Save aria-hidden="true" className="h-3.5 w-3.5" />
            {t("save")}
          </Button>
        </div>

        {conflict ? (
          <div role="alert" className="space-y-2 rounded-md border border-warning/40 bg-warning-soft p-3 text-xs text-fg">
            <p className="font-medium text-warning">{t("conflictTitle")}</p>
            <p>{t("conflictBody", { time: conflict.updatedAt.replace("T", " ").slice(0, 16) })}</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setTitle(conflict.title);
                  setContent(conflict.content);
                  setTagsText(conflict.tags.join(", "));
                  setLessonSlug(conflict.lessonSlug);
                  setBase(conflict.updatedAt);
                  setConflict(null);
                }}
              >
                {t("conflictLoad")}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => void save(conflict.updatedAt)}>
                {t("conflictKeep")}
              </Button>
            </div>
          </div>
        ) : null}
        <FailureMessage reason={failure} />

        <label className="block space-y-1">
          <span className="text-xs text-muted">{t("titleLabel")}</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={LIMITS.noteTitle}
            required
            className="h-10 w-full rounded-md border border-line-strong bg-sunken px-3 text-sm font-medium text-fg"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block min-w-0 space-y-1">
            <span className="text-xs text-muted">{t("lessonLabel")}</span>
            <select value={lessonSlug ?? ""} onChange={(e) => setLessonSlug(e.target.value || null)} className="h-9 w-full min-w-0 rounded-md border border-line-strong bg-surface px-2 text-sm text-fg">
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
              onChange={(e) => setTagsText(e.target.value)}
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
            onChange={(e) => setContent(e.target.value)}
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
