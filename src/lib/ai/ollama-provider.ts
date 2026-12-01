import { z } from "zod";
import { readNdjson } from "@/lib/utils/ndjson";
import { ProviderError, type AiProvider, type ChatChunk, type ChatRequest } from "./types";

const chunkSchema = z.object({
  message: z.object({ content: z.string() }).partial().optional(),
  done: z.boolean().optional(),
  done_reason: z.string().optional(),
  error: z.string().optional(),
});

function isAbort(error: unknown): boolean {
  return error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
}

/**
 * Adapter for a local Ollama server (POST /api/chat with streaming). The
 * base URL must already be validated as loopback by getOllamaConfig().
 */
export function createOllamaProvider(baseUrl: string, fetchImpl: typeof fetch = fetch): AiProvider {
  return {
    id: "ollama",
    async *streamChat(request: ChatRequest): AsyncGenerator<ChatChunk> {
      let response: Response;
      try {
        response = await fetchImpl(`${baseUrl}/api/chat`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          cache: "no-store",
          signal: request.signal,
          body: JSON.stringify({
            model: request.model,
            messages: request.messages,
            stream: true,
            options: {
              num_ctx: request.contextLength,
              num_predict: request.maxReplyTokens,
              temperature: request.temperature,
            },
          }),
        });
      } catch (error) {
        if (request.signal.aborted || isAbort(error)) throw new ProviderError("aborted", "Request aborted");
        throw new ProviderError("offline", "Ollama is not reachable");
      }

      if (response.status === 404) throw new ProviderError("model-missing", `Model ${request.model} is not installed`);
      if (!response.ok || !response.body) throw new ProviderError("failed", `Ollama returned HTTP ${response.status}`);

      try {
        for await (const raw of readNdjson(response.body)) {
          const chunk = chunkSchema.safeParse(raw);
          if (!chunk.success) throw new ProviderError("failed", "Unexpected response from Ollama");
          if (chunk.data.error) throw new ProviderError("failed", chunk.data.error);
          const text = chunk.data.message?.content;
          if (text) yield { type: "text", text };
          if (chunk.data.done) {
            yield { type: "done", reason: chunk.data.done_reason === "length" ? "length" : "stop" };
            return;
          }
        }
      } catch (error) {
        if (error instanceof ProviderError) throw error;
        if (request.signal.aborted || isAbort(error)) throw new ProviderError("aborted", "Request aborted");
        throw new ProviderError("failed", "The response stream broke off");
      }
      // Stream ended without a final "done" message.
      throw new ProviderError("failed", "The response ended unexpectedly");
    },
  };
}
