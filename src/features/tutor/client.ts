import { readNdjson } from "@/lib/utils/ndjson";
import type { ChatRequestBody, TutorErrorCode, TutorStreamEvent } from "./types";

const ERROR_CODES: readonly TutorErrorCode[] = [
  "invalid",
  "unauthorized",
  "disabled",
  "rate-limited",
  "busy",
  "offline",
  "misconfigured",
  "model-missing",
  "timeout",
  "failed",
];

function asErrorCode(value: unknown): TutorErrorCode {
  return ERROR_CODES.includes(value as TutorErrorCode) ? (value as TutorErrorCode) : "failed";
}

function isEvent(value: unknown): value is TutorStreamEvent {
  const type = (value as { type?: unknown } | null)?.type;
  return type === "meta" || type === "delta" || type === "done" || type === "error";
}

/**
 * Sends one question to the app's own tutor endpoint (never to Ollama) and
 * reports each stream event. Errors before streaming arrive as a single
 * "error" event. Aborting `signal` rejects with an AbortError.
 */
export async function streamTutorReply(
  body: Omit<ChatRequestBody, "history"> & { history: ChatRequestBody["history"] },
  signal: AbortSignal,
  onEvent: (event: TutorStreamEvent) => void,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/tutor/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    onEvent({ type: "error", code: "failed", saved: false });
    return;
  }

  if (!response.ok || !response.body) {
    let code: TutorErrorCode = "failed";
    try {
      code = asErrorCode(((await response.json()) as { error?: unknown }).error);
    } catch {
      // not JSON
    }
    onEvent({ type: "error", code, saved: false });
    return;
  }

  let ended = false;
  try {
    for await (const value of readNdjson(response.body)) {
      if (!isEvent(value)) continue;
      if (value.type === "error") onEvent({ ...value, code: asErrorCode(value.code) });
      else onEvent(value);
      if (value.type === "done" || value.type === "error") ended = true;
    }
  } catch (error) {
    if (signal.aborted) throw error;
  }
  if (!ended) onEvent({ type: "error", code: "failed", saved: false });
}
