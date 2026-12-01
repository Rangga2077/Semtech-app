import { z } from "zod";
import { browserStorage, type StorageLike } from "@/features/progress/device-store";
import { TUTOR_MODES, type ConversationSummary, type StoredMessage } from "./types";

/**
 * Tutor conversations kept in this browser (device/demo mode only; signed-in
 * learners store them in Supabase). Every access is guarded: storage can be
 * missing or refuse writes.
 */
export const TUTOR_DEVICE_KEY = "semtech:tutor:v1";
const MAX_CONVERSATIONS = 30;
const MAX_MESSAGES = 200;

const messageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  createdAt: z.string(),
});

const conversationSchema = z.object({
  id: z.string(),
  title: z.string(),
  mode: z.enum(TUTOR_MODES),
  lessonSlug: z.string().nullable(),
  updatedAt: z.string(),
  messages: z.array(messageSchema),
});

export type DeviceConversation = ConversationSummary & { messages: StoredMessage[] };

export function parseDeviceConversations(raw: string | null): DeviceConversation[] {
  if (!raw) return [];
  try {
    const parsed = z.array(conversationSchema).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function readRaw(storage: StorageLike | null): string | null {
  try {
    return storage?.getItem(TUTOR_DEVICE_KEY) ?? null;
  } catch {
    return null;
  }
}

function writeAll(storage: StorageLike | null, conversations: DeviceConversation[]): boolean {
  if (!storage) return false;
  try {
    storage.setItem(TUTOR_DEVICE_KEY, JSON.stringify(conversations));
    return true;
  } catch {
    return false;
  }
}

/** Inserts or replaces a conversation, newest first, keeping the most recent ones. */
export function upsertConversation(list: DeviceConversation[], conversation: DeviceConversation): DeviceConversation[] {
  const trimmed = { ...conversation, messages: conversation.messages.slice(-MAX_MESSAGES) };
  return [trimmed, ...list.filter((c) => c.id !== conversation.id)]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, MAX_CONVERSATIONS);
}

// --- external store for useSyncExternalStore --------------------------------

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: DeviceConversation[] = [];
const EMPTY: DeviceConversation[] = [];

function notify() {
  for (const listener of listeners) listener();
}

export const deviceConversationStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === TUTOR_DEVICE_KEY) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot(): DeviceConversation[] {
    const raw = readRaw(browserStorage());
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cached = parseDeviceConversations(raw);
    }
    return cached;
  },
  getServerSnapshot(): DeviceConversation[] {
    return EMPTY;
  },
  /** Returns false if the browser refused to store it. */
  save(conversation: DeviceConversation): boolean {
    const storage = browserStorage();
    const ok = writeAll(storage, upsertConversation(parseDeviceConversations(readRaw(storage)), conversation));
    notify();
    return ok;
  },
  remove(id: string): boolean {
    const storage = browserStorage();
    const ok = writeAll(storage, parseDeviceConversations(readRaw(storage)).filter((c) => c.id !== id));
    notify();
    return ok;
  },
};
