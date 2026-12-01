/**
 * Provider-neutral AI interface. The tutor only talks to this interface, so
 * the local Ollama adapter can be replaced (or joined by another adapter)
 * without touching the route or the UI. Adapters run on the server only.
 */
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  /** Context window to request from the model, in tokens. */
  contextLength: number;
  /** Upper bound on the reply length, in tokens. */
  maxReplyTokens: number;
  temperature: number;
  signal: AbortSignal;
}

export type ChatChunk = { type: "text"; text: string } | { type: "done"; reason: "stop" | "length" };

export interface ModelInfo {
  name: string;
  parameterSize: string | null;
}

export type ProviderErrorCode = "offline" | "model-missing" | "aborted" | "failed";

export class ProviderError extends Error {
  constructor(
    readonly code: ProviderErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

export interface AiProvider {
  readonly id: string;
  /** Streams the reply. Throws ProviderError; aborting `signal` ends with code "aborted". */
  streamChat(request: ChatRequest): AsyncGenerator<ChatChunk>;
}
