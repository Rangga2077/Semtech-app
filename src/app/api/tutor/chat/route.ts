import { getLocale } from "next-intl/server";
import { getOllamaConfig, type OllamaConfig } from "@/lib/ai/ollama-config";
import { getOllamaStatus } from "@/lib/ai/ollama-status";
import { createOllamaProvider } from "@/lib/ai/ollama-provider";
import { createSlotPool, type SlotPool } from "@/lib/ai/concurrency";
import { ProviderError } from "@/lib/ai/types";
import { createRateLimiter } from "@/lib/rate-limit";
import { getServerSupabase } from "@/lib/supabase/server";
import { ndjsonLine } from "@/lib/utils/ndjson";
import { getLessonContext } from "@/features/curriculum/catalog";
import { canUseTutor, getTutorAccess } from "@/features/tutor/access";
import { appendMessage, createConversation, touchConversation } from "@/features/tutor/cloud";
import { buildChatMessages } from "@/features/tutor/prompt";
import {
  TUTOR_LIMITS,
  chatRequestSchema,
  conversationTitle,
  type TutorErrorCode,
  type TutorStreamEvent,
} from "@/features/tutor/types";

/**
 * POST /api/tutor/chat: the only path from the browser to the model. The
 * browser never talks to Ollama; this handler calls it on 127.0.0.1 after
 * checking access, input, rate limit, model and concurrency, and streams
 * the reply back as NDJSON (see TutorStreamEvent).
 */

const limiter = createRateLimiter({ limit: TUTOR_LIMITS.rateLimit, windowMs: TUTOR_LIMITS.rateWindowMs });
let slots: SlotPool | null = null;

function jsonError(status: number, code: TutorErrorCode) {
  return Response.json({ error: code }, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const access = await getTutorAccess();
  if (!canUseTutor(access)) return jsonError(access.kind === "disabled" ? 403 : 401, access.kind === "disabled" ? "disabled" : "unauthorized");

  // JSON only: a cross-site page cannot send this content type without a CORS preflight, which is refused.
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return jsonError(415, "invalid");

  let body;
  try {
    body = chatRequestSchema.parse(await request.json());
  } catch {
    return jsonError(400, "invalid");
  }

  let config: OllamaConfig;
  try {
    config = getOllamaConfig();
  } catch {
    return jsonError(503, "misconfigured");
  }

  const userKey = access.kind === "cloud" ? `user:${access.user.id}` : "device";
  if (!limiter.take(userKey)) return jsonError(429, "rate-limited");

  const status = await getOllamaStatus();
  if (status.state === "misconfigured") return jsonError(503, "misconfigured");
  if (status.state === "offline") return jsonError(503, "offline");
  if (!status.models.some((m) => m.name === body.model)) return jsonError(404, "model-missing");

  slots ??= createSlotPool(config.maxConcurrency);
  const release = slots.tryAcquire();
  if (!release) return jsonError(429, "busy");

  const lesson = body.lessonSlug ? (getLessonContext(body.lessonSlug)?.lesson ?? null) : null;
  const lessonSlug = lesson ? lesson.slug : null;
  const locale = await getLocale();
  const messages = buildChatMessages({
    mode: body.mode,
    locale,
    lesson,
    history: body.history,
    message: body.message,
    contextLength: config.contextLength,
  });

  // Cloud: store the question first. "persisted" is only true once Supabase has confirmed it.
  let conversationId: string | null = null;
  let persisted = false;
  const supabase = access.kind === "cloud" ? await getServerSupabase() : null;
  if (supabase) {
    try {
      if (body.conversationId) {
        conversationId = body.conversationId;
        await touchConversation(supabase, conversationId, { mode: body.mode, lessonSlug });
      } else {
        conversationId = await createConversation(supabase, { title: conversationTitle(body.message), mode: body.mode, lessonSlug });
      }
      await appendMessage(supabase, conversationId, "user", body.message);
      persisted = true;
    } catch {
      persisted = false;
    }
  }

  const abort = new AbortController();
  const timeout = AbortSignal.timeout(config.requestTimeoutMs);
  const signal = AbortSignal.any([request.signal, abort.signal, timeout]);
  const provider = createOllamaProvider(config.baseUrl);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: TutorStreamEvent) => {
        try {
          controller.enqueue(ndjsonLine(event));
        } catch {
          // The client has gone; keep going so the slot is released and the reply saved.
        }
      };
      send({ type: "meta", conversationId, model: body.model, persisted });

      let reply = "";
      let end: { type: "done"; reason: "stop" | "length" | "stopped" } | { type: "error"; code: TutorErrorCode };
      try {
        let reason: "stop" | "length" = "stop";
        for await (const chunk of provider.streamChat({
          model: body.model,
          messages,
          contextLength: config.contextLength,
          maxReplyTokens: TUTOR_LIMITS.maxReplyTokens,
          temperature: 0.4,
          signal,
        })) {
          if (chunk.type === "text") {
            reply += chunk.text;
            send({ type: "delta", text: chunk.text });
          } else {
            reason = chunk.reason;
          }
        }
        end = { type: "done", reason };
      } catch (error) {
        const code = error instanceof ProviderError ? error.code : "failed";
        if (code === "aborted") end = timeout.aborted ? { type: "error", code: "timeout" } : { type: "done", reason: "stopped" };
        else end = { type: "error", code };
      } finally {
        release();
      }

      let saved = persisted;
      if (persisted && supabase && conversationId && reply.trim()) {
        try {
          await appendMessage(supabase, conversationId, "assistant", reply.slice(0, 50_000));
        } catch {
          saved = false;
        }
      }
      send({ ...end, saved });
      try {
        controller.close();
      } catch {
        // already closed by a cancelled client
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
