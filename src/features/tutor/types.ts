import { z } from "zod";

export const TUTOR_MODES = ["explain", "practice", "engineer"] as const;
export type TutorMode = (typeof TUTOR_MODES)[number];

/** Request and size limits, shared by the route (enforced) and the UI (shown). */
export const TUTOR_LIMITS = {
  maxMessageChars: 4000,
  maxHistoryMessages: 20,
  maxHistoryMessageChars: 8000,
  maxReplyTokens: 1024,
  /** Requests per user per window. */
  rateLimit: 30,
  rateWindowMs: 10 * 60_000,
  titleChars: 80,
} as const;

export const chatRequestSchema = z.object({
  /** Existing cloud conversation to append to; omitted for a new one (and in device mode). */
  conversationId: z.uuid().optional(),
  mode: z.enum(TUTOR_MODES),
  lessonSlug: z.string().regex(/^[a-z0-9-]{1,100}$/).optional(),
  model: z.string().min(1).max(200),
  message: z.string().trim().min(1).max(TUTOR_LIMITS.maxMessageChars),
  /** Earlier turns of this conversation, oldest first; trimmed again on the server. */
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(TUTOR_LIMITS.maxHistoryMessageChars) }))
    .max(TUTOR_LIMITS.maxHistoryMessages)
    .default([]),
});
export type ChatRequestBody = z.infer<typeof chatRequestSchema>;

export interface TutorTurn {
  role: "user" | "assistant";
  content: string;
}

/** Events in the tutor's NDJSON response stream. */
export type TutorStreamEvent =
  | { type: "meta"; conversationId: string | null; model: string; persisted: boolean }
  | { type: "delta"; text: string }
  | { type: "done"; reason: "stop" | "length" | "stopped"; saved: boolean }
  | { type: "error"; code: TutorErrorCode; saved: boolean };

/** Errors returned before streaming (JSON body with an HTTP status) or inside the stream. */
export type TutorErrorCode =
  | "invalid"
  | "unauthorized"
  | "disabled"
  | "rate-limited"
  | "busy"
  | "offline"
  | "misconfigured"
  | "model-missing"
  | "timeout"
  | "failed";

export interface ConversationSummary {
  id: string;
  title: string;
  mode: TutorMode;
  lessonSlug: string | null;
  updatedAt: string;
}

export interface StoredMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export function conversationTitle(firstMessage: string): string {
  const flat = firstMessage.replace(/\s+/g, " ").trim();
  return flat.length > TUTOR_LIMITS.titleChars ? `${flat.slice(0, TUTOR_LIMITS.titleChars - 1)}…` : flat;
}

export function parseConversationContext(context: unknown): { mode: TutorMode; lessonSlug: string | null } {
  const value = (context ?? {}) as Record<string, unknown>;
  const mode = TUTOR_MODES.includes(value.mode as TutorMode) ? (value.mode as TutorMode) : "explain";
  const lessonSlug = typeof value.lessonSlug === "string" ? value.lessonSlug : null;
  return { mode, lessonSlug };
}
