"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Bot, ChevronDown, CloudOff, History, Loader2, MessageSquarePlus, RefreshCw, Send, Square, Trash2 } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { OllamaStatus } from "@/lib/ai/ollama-status";
import { randomId } from "@/lib/utils/id";
import { cn } from "@/lib/utils/cn";
import { deleteConversationAction, listConversationsAction, loadConversationAction } from "@/features/tutor/actions";
import { streamTutorReply } from "@/features/tutor/client";
import { deviceConversationStore } from "@/features/tutor/device-store";
import {
  TUTOR_LIMITS,
  TUTOR_MODES,
  conversationTitle,
  type ConversationSummary,
  type StoredMessage,
  type TutorErrorCode,
  type TutorMode,
} from "@/features/tutor/types";
import { MarkdownView } from "@/components/ui/markdown";

type ItemState = "streaming" | "done" | "length" | "stopped" | "error";

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  state?: ItemState;
  errorCode?: TutorErrorCode;
}

type SaveState = "none" | "saved" | "not-saved" | "device" | "device-failed";

export interface LessonOption {
  slug: string;
  title: string;
  trackCode: string;
}

export interface TutorWorkspaceProps {
  storage: "cloud" | "device";
  initialStatus: OllamaStatus;
  preferredModel: string | null;
  contextLength: number;
  lessons: LessonOption[];
  initialLessonSlug: string | null;
  initialConversations: ConversationSummary[];
  initialConversation: { id: string; mode: TutorMode; lessonSlug: string | null; messages: StoredMessage[] } | null;
}

function pickModel(status: OllamaStatus, preferred: string | null, current: string | null): string | null {
  if (status.state !== "online" || status.models.length === 0) return null;
  const names = status.models.map((m) => m.name);
  if (current && names.includes(current)) return current;
  if (preferred && names.includes(preferred)) return preferred;
  return names[0] ?? null;
}

function toItems(messages: StoredMessage[]): ChatItem[] {
  return messages.map((m) => ({ id: m.id, role: m.role, content: m.content, state: "done" }));
}

const statusTone: Record<OllamaStatus["state"], StatusTone> = { online: "success", offline: "danger", misconfigured: "warning" };
const noop = () => () => {};
const emptyList = () => [];

export function TutorWorkspace(props: TutorWorkspaceProps) {
  const t = useTranslations("tutor");
  const locale = useLocale();
  const { storage } = props;

  const [status, setStatus] = useState<OllamaStatus>(props.initialStatus);
  const [checking, setChecking] = useState(false);
  const [model, setModel] = useState<string | null>(() => pickModel(props.initialStatus, props.preferredModel, null));
  const [mode, setMode] = useState<TutorMode>(props.initialConversation?.mode ?? "explain");
  const [lessonSlug, setLessonSlug] = useState<string | null>(props.initialConversation?.lessonSlug ?? props.initialLessonSlug);
  const [conversationId, setConversationId] = useState<string | null>(props.initialConversation?.id ?? null);
  const [items, setItems] = useState<ChatItem[]>(() => toItems(props.initialConversation?.messages ?? []));
  const [cloudList, setCloudList] = useState<ConversationSummary[]>(props.initialConversations);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [notice, setNotice] = useState<TutorErrorCode | "load-failed" | null>(null);
  const [saveState, setSaveState] = useState<SaveState>(props.initialConversation ? (storage === "cloud" ? "saved" : "device") : "none");
  const [showList, setShowList] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const deviceList = useSyncExternalStore(
    storage === "device" ? deviceConversationStore.subscribe : noop,
    storage === "device" ? deviceConversationStore.getSnapshot : emptyList,
    deviceConversationStore.getServerSnapshot,
  );
  const conversations: ConversationSummary[] = storage === "device" ? deviceList : cloudList;

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Follow the reply as it streams, unless the learner has scrolled up to read.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [items]);

  // Stop a running reply if the learner leaves the page.
  useEffect(() => () => abortRef.current?.abort(), []);

  const online = status.state === "online";
  const lessonTitle = props.lessons.find((l) => l.slug === lessonSlug)?.title ?? null;

  async function checkAgain() {
    setChecking(true);
    try {
      const response = await fetch("/api/tutor/status", { cache: "no-store" });
      if (response.ok) {
        const next = (await response.json()) as OllamaStatus;
        setStatus(next);
        setModel((current) => pickModel(next, props.preferredModel, current));
      }
    } catch {
      setStatus({ state: "offline" });
    } finally {
      setChecking(false);
    }
  }

  function setUrl(id: string | null) {
    const url = id && storage === "cloud" ? `/tutor?c=${id}` : "/tutor";
    window.history.replaceState(null, "", url);
  }

  function newConversation() {
    if (streaming) return;
    setConversationId(null);
    setItems([]);
    setSaveState("none");
    setNotice(null);
    setShowList(false);
    setUrl(null);
    inputRef.current?.focus();
  }

  async function openConversation(summary: ConversationSummary) {
    if (streaming || summary.id === conversationId) return;
    setNotice(null);
    setShowList(false);
    if (storage === "device") {
      const found = deviceList.find((c) => c.id === summary.id);
      if (!found) return;
      setItems(toItems(found.messages));
      setSaveState("device");
    } else {
      const result = await loadConversationAction(summary.id);
      if (!result.ok) {
        setNotice("load-failed");
        return;
      }
      setItems(toItems(result.data));
      setSaveState("saved");
    }
    setConversationId(summary.id);
    setMode(summary.mode);
    setLessonSlug(summary.lessonSlug);
    setUrl(summary.id);
  }

  async function removeConversation(id: string) {
    setConfirmDelete(null);
    if (storage === "device") {
      deviceConversationStore.remove(id);
    } else {
      const result = await deleteConversationAction(id);
      if (!result.ok) {
        setNotice("load-failed");
        return;
      }
      setCloudList((list) => list.filter((c) => c.id !== id));
    }
    if (id === conversationId) newConversation();
  }

  async function send(text: string) {
    const message = text.trim();
    if (!message || !model || streaming) return;

    const userItem: ChatItem = { id: randomId(), role: "user", content: message, state: "done" };
    const replyId = randomId();
    const history = items
      .filter((item) => item.content && item.state !== "error")
      .slice(-TUTOR_LIMITS.maxHistoryMessages)
      .map((item) => ({ role: item.role, content: item.content.slice(0, TUTOR_LIMITS.maxHistoryMessageChars) }));
    const previousItems = items;

    setItems([...items, userItem, { id: replyId, role: "assistant", content: "", state: "streaming" }]);
    setInput("");
    setNotice(null);
    setStreaming(true);
    stickToBottom.current = true;

    const controller = new AbortController();
    abortRef.current = controller;
    // Mutated by the stream callback, so kept in one object rather than narrowed locals.
    const outcome: { started: boolean; reply: string; state: ItemState; errorCode?: TutorErrorCode; saved: boolean; id: string | null } = {
      started: false,
      reply: "",
      state: "done",
      saved: false,
      id: conversationId,
    };

    const updateReply = (patch: Partial<ChatItem>) =>
      setItems((list) => list.map((item) => (item.id === replyId ? { ...item, ...patch } : item)));

    try {
      await streamTutorReply(
        {
          conversationId: storage === "cloud" && outcome.id ? outcome.id : undefined,
          mode,
          lessonSlug: lessonSlug ?? undefined,
          model,
          message,
          history,
        },
        controller.signal,
        (event) => {
          if (event.type === "meta") {
            outcome.started = true;
            if (storage === "cloud" && event.conversationId) {
              outcome.id = event.conversationId;
              setConversationId(event.conversationId);
              setUrl(event.conversationId);
            }
          } else if (event.type === "delta") {
            outcome.reply += event.text;
            updateReply({ content: outcome.reply });
          } else if (event.type === "done") {
            outcome.state = event.reason === "stopped" ? "stopped" : event.reason === "length" ? "length" : "done";
            outcome.saved = event.saved;
          } else {
            outcome.state = "error";
            outcome.errorCode = event.code;
            outcome.saved = event.saved;
          }
        },
      );
    } catch {
      outcome.state = "stopped";
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }

    if (!outcome.started) {
      // Refused before the model ran (offline, busy, rate limit...): put the question back to retry.
      setItems(previousItems);
      setInput(message);
      if (outcome.state !== "stopped") setNotice(outcome.errorCode ?? "failed");
      if (outcome.errorCode === "offline" || outcome.errorCode === "model-missing") void checkAgain();
      return;
    }

    updateReply({ content: outcome.reply, state: outcome.state, errorCode: outcome.errorCode });

    if (storage === "device") {
      const id = outcome.id ?? randomId();
      setConversationId(id);
      const now = new Date().toISOString();
      const finished: ChatItem[] = [...previousItems, userItem, { id: replyId, role: "assistant", content: outcome.reply, state: outcome.state }];
      const stored: StoredMessage[] = finished
        .filter((item) => item.content && item.state !== "error")
        .map((item) => ({ id: item.id, role: item.role, content: item.content, createdAt: now }));
      const firstUser = stored.find((m) => m.role === "user")?.content ?? message;
      const ok = deviceConversationStore.save({ id, title: conversationTitle(firstUser), mode, lessonSlug, updatedAt: now, messages: stored });
      setSaveState(ok ? "device" : "device-failed");
    } else {
      setSaveState(outcome.saved ? "saved" : "not-saved");
      const list = await listConversationsAction();
      if (list.ok) setCloudList(list.data);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send(input);
    }
  }

  const starters = [
    ...(lessonTitle ? [t(`starters.${mode}.lesson`, { lesson: lessonTitle })] : []),
    t(`starters.${mode}.a`),
    t(`starters.${mode}.b`),
    ...(lessonTitle ? [] : [t(`starters.${mode}.c`)]),
  ];

  const dateFormat = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* Conversation list: a sidebar on desktop, a collapsible panel on the phone. */}
      <div className="min-w-0 space-y-3">
        <div className="flex gap-2">
          <Button variant="primary" size="sm" className="flex-1" onClick={newConversation} disabled={streaming}>
            <MessageSquarePlus aria-hidden="true" className="h-4 w-4" />
            {t("newConversation")}
          </Button>
          <Button variant="secondary" size="sm" className="lg:hidden" aria-expanded={showList} aria-controls="tutor-history" onClick={() => setShowList((v) => !v)}>
            <History aria-hidden="true" className="h-4 w-4" />
            {t("history", { count: conversations.length })}
            <ChevronDown aria-hidden="true" className={cn("h-3.5 w-3.5 transition-transform", showList && "rotate-180")} />
          </Button>
        </div>
        <Panel id="tutor-history" className={cn(showList ? "block" : "hidden", "lg:block")} aria-label={t("historyLabel")}>
          {conversations.length === 0 ? (
            <p className="p-4 text-xs leading-relaxed text-muted">{t("historyEmpty")}</p>
          ) : (
            <ul className="max-h-[28rem] divide-y divide-line overflow-y-auto">
              {conversations.map((c) => (
                <li key={c.id} className={cn("group flex items-start gap-1 px-2 py-2", c.id === conversationId && "bg-accent-soft")}>
                  <button
                    type="button"
                    onClick={() => void openConversation(c)}
                    disabled={streaming}
                    aria-current={c.id === conversationId ? "true" : undefined}
                    className="min-w-0 flex-1 rounded-sm px-1 text-left disabled:cursor-not-allowed"
                  >
                    <span className="block truncate text-sm text-fg">{c.title || t("untitled")}</span>
                    <span className="mt-0.5 block font-mono text-[11px] text-subtle">
                      {t(`modes.${c.mode}.label`)} · {dateFormat.format(new Date(c.updatedAt))}
                    </span>
                  </button>
                  {confirmDelete === c.id ? (
                    <span className="flex shrink-0 gap-1">
                      <Button variant="danger" size="sm" onClick={() => void removeConversation(c.id)}>{t("delete")}</Button>
                      <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(null)}>{t("cancel")}</Button>
                    </span>
                  ) : (
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" aria-label={t("deleteAria", { title: c.title })} disabled={streaming} onClick={() => setConfirmDelete(c.id)}>
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <p className="hidden text-xs leading-relaxed text-subtle lg:block">{storage === "cloud" ? t("storageCloud") : t("storageDevice")}</p>
      </div>

      <Panel className="flex min-w-0 flex-col" aria-labelledby="tutor-chat-title">
        {/* Header: status, model, mode, lesson */}
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="tutor-chat-title" className="mr-auto text-sm font-semibold text-fg">{t("chatTitle")}</h2>
            <StatusBadge tone={statusTone[status.state]}>{t(`status.${status.state}`)}</StatusBadge>
            {online && status.models.length > 0 ? (
              <label className="flex items-center gap-1.5 text-xs text-muted">
                <span className="sr-only sm:not-sr-only">{t("model")}</span>
                <select
                  value={model ?? ""}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={streaming}
                  className="h-8 max-w-[12rem] rounded-md border border-line-strong bg-surface px-2 font-mono text-xs text-fg"
                >
                  {status.models.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name}
                      {m.parameterSize ? ` (${m.parameterSize})` : ""}
                    </option>
                  ))}
                </select>
                <span className="hidden font-mono text-[11px] text-subtle sm:inline" title={t("contextHint")}>
                  {t("context", { tokens: props.contextLength })}
                </span>
              </label>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => void checkAgain()} disabled={checking}>
                <RefreshCw aria-hidden="true" className={cn("h-3.5 w-3.5", checking && "animate-spin")} />
                {t("checkAgain")}
              </Button>
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
            <div role="radiogroup" aria-label={t("mode")} className="flex gap-1 rounded-md border border-line-strong p-0.5">
              {TUTOR_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={m === mode}
                  disabled={streaming}
                  onClick={() => setMode(m)}
                  className={cn("h-8 flex-1 rounded-sm px-2 text-sm transition-colors", m === mode ? "bg-accent text-on-accent" : "text-muted hover:text-fg")}
                >
                  {t(`modes.${m}.label`)}
                </button>
              ))}
            </div>
            <label className="flex min-w-0 items-center gap-2 text-xs text-muted">
              <span className="shrink-0">{t("lesson")}</span>
              <select
                value={lessonSlug ?? ""}
                onChange={(e) => setLessonSlug(e.target.value || null)}
                disabled={streaming}
                className="h-8 min-w-0 flex-1 rounded-md border border-line-strong bg-surface px-2 text-xs text-fg"
              >
                <option value="">{t("noLesson")}</option>
                {props.lessons.map((l) => (
                  <option key={l.slug} value={l.slug}>
                    {l.trackCode} · {l.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="text-xs leading-relaxed text-muted">{t(`modes.${mode}.description`)}</p>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
          }}
          className="h-[min(60dvh,40rem)] min-h-[18rem] overflow-y-auto bg-sunken p-4"
          aria-live="polite"
          aria-busy={streaming}
        >
          {!online ? (
            <OfflineHelp status={status} lessonSlug={lessonSlug} lessonTitle={lessonTitle} />
          ) : status.models.length === 0 ? (
            <div className="space-y-2 text-sm leading-relaxed text-fg">
              <p className="font-medium">{t("noModels.title")}</p>
              <p className="text-muted">{t("noModels.body")}</p>
              <pre className="rounded-md border border-line bg-surface p-3 font-mono text-xs">ollama pull llama3.2:3b</pre>
              <p className="text-xs text-muted">{t("noModels.note")}</p>
            </div>
          ) : items.length === 0 ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-fg">
                <Bot aria-hidden="true" className="h-5 w-5 text-accent" />
                <p>{lessonTitle ? t("emptyWithLesson", { lesson: lessonTitle }) : t("empty")}</p>
              </div>
              <ul className="grid gap-2">
                {starters.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => {
                        setInput(s);
                        inputRef.current?.focus();
                      }}
                      className="w-full rounded-md border border-line bg-surface px-3 py-2 text-left text-sm text-fg transition-colors hover:border-line-strong"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ol className="space-y-4">
              {items.map((item) => (
                <li key={item.id} className={cn("min-w-0", item.role === "user" && "flex justify-end")}>
                  {item.role === "user" ? (
                    <div className="max-w-[85%] whitespace-pre-wrap rounded-md bg-accent-soft px-3 py-2 text-sm leading-relaxed text-fg">
                      <span className="sr-only">{t("you")}: </span>
                      {item.content}
                    </div>
                  ) : (
                    <div className="rounded-md border border-line bg-surface px-3 py-2 text-sm leading-relaxed text-fg">
                      <p className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-subtle">
                        <Bot aria-hidden="true" className="h-3.5 w-3.5" />
                        {t("tutorLabel")}
                      </p>
                      {item.content ? <MarkdownView text={item.content} /> : null}
                      {item.state === "streaming" && !item.content ? (
                        <p className="flex items-center gap-2 text-muted">
                          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                          {t("thinking")}
                        </p>
                      ) : null}
                      {item.state === "stopped" || item.state === "length" || item.state === "error" ? (
                        <p className={cn("mt-2 text-xs", item.state === "error" ? "text-danger" : "text-muted")}>
                          {item.state === "error" ? t(`errors.${item.errorCode ?? "failed"}`) : t(`ended.${item.state}`)}
                        </p>
                      ) : null}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Composer */}
        <form onSubmit={onSubmit} className="space-y-2 border-t border-line p-4">
          {notice ? (
            <p role="alert" className="rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger">
              {t(`errors.${notice}`)}
            </p>
          ) : null}
          <label htmlFor="tutor-input" className="sr-only">{t("inputLabel")}</label>
          <textarea
            id="tutor-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={3}
            maxLength={TUTOR_LIMITS.maxMessageChars}
            disabled={!online || !model}
            placeholder={t(`placeholder.${mode}`)}
            className="block w-full resize-y rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle disabled:opacity-60"
          />
          <div className="flex flex-wrap items-center gap-3">
            <p className="mr-auto text-xs text-subtle">
              {input.length > TUTOR_LIMITS.maxMessageChars - 500 ? `${input.length} / ${TUTOR_LIMITS.maxMessageChars} · ` : ""}
              {saveState !== "none" ? t(`save.${saveState}`) : t("enterHint")}
            </p>
            {streaming ? (
              <Button type="button" variant="secondary" size="sm" onClick={() => abortRef.current?.abort()}>
                <Square aria-hidden="true" className="h-3.5 w-3.5" />
                {t("stop")}
              </Button>
            ) : (
              <Button type="submit" variant="primary" size="sm" disabled={!online || !model || !input.trim()}>
                <Send aria-hidden="true" className="h-3.5 w-3.5" />
                {t("send")}
              </Button>
            )}
          </div>
          <p className="text-xs leading-relaxed text-subtle">{t("disclaimer")}</p>
        </form>
      </Panel>
    </div>
  );
}

function OfflineHelp({ status, lessonSlug, lessonTitle }: { status: OllamaStatus; lessonSlug: string | null; lessonTitle: string | null }) {
  const t = useTranslations("tutor");
  return (
      <div className="space-y-3 text-sm leading-relaxed text-fg">
        <p className="flex items-center gap-2 font-medium">
          <CloudOff aria-hidden="true" className="h-4 w-4 text-danger" />
          {status.state === "misconfigured" ? t("offline.misconfiguredTitle") : t("offline.title")}
        </p>
        {status.state === "misconfigured" ? (
          <p className="text-muted">{t("offline.misconfiguredBody")}</p>
        ) : (
          <>
            <p className="text-muted">{t("offline.body")}</p>
            <ol className="list-decimal space-y-1 pl-5 text-muted">
              <li>{t("offline.step1")}</li>
              <li>
                {t("offline.step2")} <code className="rounded-sm bg-surface px-1 font-mono text-xs">ollama list</code>
              </li>
              <li>{t("offline.step3")}</li>
            </ol>
          </>
        )}
        <p className="text-muted">{t("offline.noFake")}</p>
        {lessonSlug && lessonTitle ? (
          <Link href={`/lessons/${lessonSlug}`} className={buttonClasses("secondary", "sm")}>
            {t("offline.studyLesson", { lesson: lessonTitle })}
          </Link>
        ) : (
          <Link href="/tracks" className={buttonClasses("secondary", "sm")}>
            {t("offline.browseTracks")}
          </Link>
        )}
      </div>
  );
}
