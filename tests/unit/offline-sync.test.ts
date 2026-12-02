import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import type { StorageLike } from "@/features/progress/device-store";
import { createDeviceBackend } from "@/features/workspace/device-backend";
import { DRAFTS_KEY, NEW_NOTE_DRAFT, readDrafts, unsyncedCount, writeDrafts, type NoteDraft, type ProjectDraft } from "@/features/workspace/drafts";
import { WorkspaceStore } from "@/features/workspace/store";
import { emptyWorkspace, type MutationResult, type Note, type NoteInput, type ProjectWork, type WorkspaceBackend } from "@/features/workspace/types";
import { PAGE_CACHE, STATIC_CACHE, staticAssetsIn } from "@/lib/pwa/offline-cache";
import { buildCsp, createNonce } from "@/lib/security/csp";

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

const NOTE_ID = "11111111-1111-4111-8111-111111111111";
const savedNote = (patch: Partial<Note> = {}): Note => ({
  id: NOTE_ID,
  title: "Pumps",
  content: "v1",
  tags: [],
  lessonSlug: null,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T01:00:00.000Z",
  ...patch,
});

const noteDraft = (patch: Partial<NoteDraft> = {}, fields: Partial<NoteDraft["fields"]> = {}): NoteDraft => ({
  kind: "note",
  key: `note:${NOTE_ID}`,
  noteId: NOTE_ID,
  fields: { title: "Pumps", content: "v2 offline", tagsText: "", lessonSlug: null, ...fields },
  base: "2026-12-01T01:00:00.000Z",
  savedAt: "2026-12-01T02:00:00.000Z",
  pending: false,
  conflict: false,
  ...patch,
});

/** A cloud backend whose saveNote/saveProjectWork behaviour each test scripts. */
function scriptedBackend(saveNote: (input: NoteInput) => Promise<MutationResult<Note>>, saveProjectWork?: WorkspaceBackend["saveProjectWork"]): WorkspaceBackend {
  const unused = async () => ({ ok: false as const, reason: "unavailable" as const });
  return {
    saveNote,
    saveProjectWork: saveProjectWork ?? unused,
    deleteNote: unused,
    setBookmark: unused,
    logSession: unused,
    deleteSession: unused,
    savePlan: unused,
  };
}

function cloudStore(backend: WorkspaceBackend, storage = memoryStorage(), notes: Note[] = [savedNote()]) {
  const store = new WorkspaceStore({ mode: "cloud", initial: { ...emptyWorkspace(), notes }, backend, storage: () => storage, scope: "cloud:user-a" });
  return { store, storage };
}

describe("draft storage", () => {
  it("keeps drafts per account and skips anything malformed", () => {
    const storage = memoryStorage();
    expect(writeDrafts(storage, "cloud:a", { [`note:${NOTE_ID}`]: noteDraft() })).toBe(true);
    writeDrafts(storage, "cloud:b", { [NEW_NOTE_DRAFT]: noteDraft({ key: NEW_NOTE_DRAFT, noteId: null }) });
    expect(Object.keys(readDrafts(storage, "cloud:a"))).toEqual([`note:${NOTE_ID}`]);
    expect(Object.keys(readDrafts(storage, "cloud:b"))).toEqual([NEW_NOTE_DRAFT]);
    expect(readDrafts(storage, "cloud:c")).toEqual({});

    const raw = JSON.parse(storage.getItem(DRAFTS_KEY)!);
    raw["cloud:a"]["note:bad"] = { kind: "note", key: "note:bad" };
    storage.setItem(DRAFTS_KEY, JSON.stringify(raw));
    expect(Object.keys(readDrafts(storage, "cloud:a"))).toEqual([`note:${NOTE_ID}`]);

    storage.setItem(DRAFTS_KEY, "not json");
    expect(readDrafts(storage, "cloud:a")).toEqual({});
    expect(readDrafts(null, "cloud:a")).toEqual({});
  });

  it("counts only drafts that still need the learner", () => {
    expect(unsyncedCount({ a: noteDraft({ key: "a" }), b: noteDraft({ key: "b", pending: true }), c: noteDraft({ key: "c", conflict: true }) })).toBe(2);
  });
});

describe("offline sync of notes and projects", () => {
  it("keeps a save that could not reach the cloud and sends it later", async () => {
    let online = false;
    const sent: NoteInput[] = [];
    const { store, storage } = cloudStore(
      scriptedBackend(async (input) => {
        sent.push(input);
        if (!online) throw new TypeError("Failed to fetch"); // what a server action does offline
        return { ok: true, data: savedNote({ content: input.content, updatedAt: "2026-12-01T03:00:00.000Z" }) };
      }),
    );
    const draft = noteDraft();
    store.putDraft(draft);
    const first = await store.saveNoteDraft(draft);
    expect(first).toEqual({ ok: false, reason: "unavailable" });
    expect(store.getSnapshot().drafts[draft.key]?.pending).toBe(true);
    expect(store.getSnapshot().data.notes[0]!.content).toBe("v1"); // never shown as saved
    expect(readDrafts(storage, "cloud:user-a")[draft.key]?.pending).toBe(true); // survives a reload

    online = true;
    await store.syncPending();
    expect(sent.at(-1)).toMatchObject({ id: NOTE_ID, content: "v2 offline", expectedUpdatedAt: "2026-12-01T01:00:00.000Z" });
    expect(store.getSnapshot().drafts).toEqual({});
    expect(store.getSnapshot().data.notes[0]).toMatchObject({ content: "v2 offline", updatedAt: "2026-12-01T03:00:00.000Z" });
  });

  it("never overwrites a newer cloud version: it shows it and waits for the learner", async () => {
    let calls = 0;
    const latest = savedNote({ content: "edited on the phone", updatedAt: "2026-12-01T02:30:00.000Z" });
    const { store } = cloudStore(
      scriptedBackend(async () => {
        calls++;
        return { ok: false, reason: "conflict", latest };
      }),
    );
    const draft = noteDraft({ pending: true });
    store.putDraft(draft);
    await store.syncPending();
    const after = store.getSnapshot();
    expect(after.drafts[draft.key]).toMatchObject({ conflict: true, pending: false, fields: { content: "v2 offline" } });
    expect(after.data.notes[0]!.content).toBe("edited on the phone");
    await store.syncPending(); // conflicts are not retried automatically
    expect(calls).toBe(1);
  });

  it("keeps typing that happened while a save was in flight", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const { store } = cloudStore(
      scriptedBackend(async (input) => {
        await gate;
        return { ok: true, data: savedNote({ content: input.content, updatedAt: "2026-12-01T03:00:00.000Z" }) };
      }),
    );
    const draft = noteDraft();
    store.putDraft(draft);
    const saving = store.saveNoteDraft(draft);
    store.putDraft(noteDraft({}, { content: "v3 typed during the save" }));
    release();
    await saving;
    expect(store.getSnapshot().drafts[draft.key]).toMatchObject({ base: "2026-12-01T03:00:00.000Z", fields: { content: "v3 typed during the save" } });
  });

  it("gives a new note its id once the cloud creates it", async () => {
    const { store } = cloudStore(
      scriptedBackend(async (input) => ({ ok: true, data: savedNote({ id: "22222222-2222-4222-8222-222222222222", title: input.title, content: input.content }) })),
      memoryStorage(),
      [],
    );
    const draft = noteDraft({ key: NEW_NOTE_DRAFT, noteId: null, base: null, pending: true }, { title: "New" });
    store.putDraft(draft);
    await store.syncPending();
    expect(store.getSnapshot().drafts).toEqual({});
    expect(store.getSnapshot().data.notes.map((n) => n.title)).toEqual(["New"]);
  });

  it("stops retrying after the first unreachable save in a batch", async () => {
    let calls = 0;
    const { store } = cloudStore(
      scriptedBackend(async () => {
        calls++;
        return { ok: false, reason: "unavailable" };
      }),
    );
    store.putDraft(noteDraft({ pending: true }));
    store.putDraft(noteDraft({ key: NEW_NOTE_DRAFT, noteId: null, base: null, pending: true }));
    await store.syncPending();
    expect(calls).toBe(1);
  });

  it("detects project conflicts too", async () => {
    const latest: ProjectWork = { projectSlug: "basic-electrical-circuit", completedTasks: [], work: "from laptop", reflection: "", status: "draft", submittedAt: null, updatedAt: "2026-12-01T05:00:00.000Z" };
    const { store } = cloudStore(scriptedBackend(async () => ({ ok: false, reason: "unavailable" }), async () => ({ ok: false, reason: "conflict", latest })));
    const draft: ProjectDraft = {
      kind: "project",
      key: "project:basic-electrical-circuit",
      projectSlug: "basic-electrical-circuit",
      fields: { completedTasks: ["series-hand"], work: "from phone", reflection: "", status: "draft" },
      base: "2026-12-01T04:00:00.000Z",
      savedAt: "2026-12-01T05:30:00.000Z",
      pending: true,
      conflict: false,
    };
    store.putDraft(draft);
    await store.syncPending();
    expect(store.getSnapshot().drafts[draft.key]?.conflict).toBe(true);
    expect(store.getSnapshot().data.projects["basic-electrical-circuit"]?.work).toBe("from laptop");
  });

  it("reports a thrown server action as unavailable for other writes", async () => {
    const backend = scriptedBackend(async () => ({ ok: false, reason: "unavailable" }));
    backend.logSession = async () => {
      throw new TypeError("Failed to fetch");
    };
    const { store } = cloudStore(backend);
    expect(await store.logSession({ startedAt: "2026-12-01T10:00:00.000Z", minutes: 30, activity: "theory", note: "" })).toEqual({ ok: false, reason: "unavailable" });
  });

  it("in demo mode, clears the draft once the browser has stored the note", async () => {
    const storage = memoryStorage();
    const store = new WorkspaceStore({ mode: "device", initial: emptyWorkspace(), backend: createDeviceBackend(() => storage), storage: () => storage, scope: "device:-" });
    const draft = noteDraft({ key: NEW_NOTE_DRAFT, noteId: null, base: null }, { title: "Local" });
    store.putDraft(draft);
    const result = await store.saveNoteDraft(draft);
    expect(result.ok).toBe(true);
    expect(store.getSnapshot().drafts).toEqual({});
    expect(store.getSnapshot().data.notes.map((n) => n.title)).toEqual(["Local"]);
  });
});

describe("PWA and offline cache", () => {
  const sw = readFileSync(join(process.cwd(), "public", "sw.js"), "utf8");

  it("uses the same cache names in the service worker and the page", () => {
    expect(sw).toContain(`"${PAGE_CACHE}"`);
    expect(sw).toContain(`"${STATIC_CACHE}"`);
  });

  it("never caches API routes, auth pages or non-GET requests", () => {
    for (const path of ['"/api/"', '"/auth/"', '"/login"', '"/register"']) expect(sw).toContain(path);
    expect(sw).toContain('request.method !== "GET"');
    expect(sw).toContain("url.origin !== self.location.origin");
  });

  it("finds the build assets a saved page needs", () => {
    const html = `<link rel="stylesheet" href="/_next/static/chunks/a.css"><script src="/_next/static/chunks/b.js" async></script><script>self.__next_f.push([1,"/_next/static/chunks/b.js"])</script>`;
    expect(staticAssetsIn(html)).toEqual(["/_next/static/chunks/a.css", "/_next/static/chunks/b.js"]);
  });

  it("has an installable manifest whose icons exist", () => {
    const m = manifest();
    expect(m.start_url).toBe("/dashboard");
    expect(m.display).toBe("standalone");
    const icons = m.icons ?? [];
    expect(icons.some((i) => i.sizes === "192x192")).toBe(true);
    expect(icons.some((i) => i.sizes === "512x512" && i.purpose === "maskable")).toBe(true);
    for (const icon of icons) expect(existsSync(join(process.cwd(), "public", icon.src))).toBe(true);
  });
});

describe("content security policy", () => {
  it("requires the nonce for scripts and blocks framing, plugins and foreign forms", () => {
    const csp = buildCsp({ nonce: "abc", dev: false, supabaseUrl: "https://xyz.supabase.co" });
    expect(csp).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("connect-src 'self' https://xyz.supabase.co wss://xyz.supabase.co");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self'");
    // The LAN address is plain http, so upgrading requests would break it.
    expect(csp).not.toContain("upgrade-insecure-requests");
  });

  it("allows eval and hot-reload sockets only in development", () => {
    const csp = buildCsp({ nonce: "abc", dev: true, supabaseUrl: null });
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("ws:");
  });

  it("creates a fresh, unguessable nonce each time", () => {
    const a = createNonce();
    expect(a).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    expect(createNonce()).not.toBe(a);
  });
});
