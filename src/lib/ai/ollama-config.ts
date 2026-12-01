const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]", "::1"]);

export const DEFAULT_OLLAMA_URL = "http://127.0.0.1:11434";

export interface OllamaConfig {
  baseUrl: string;
  /** Preferred model name; only used if it is actually installed. */
  preferredModel: string | null;
  contextLength: number;
  requestTimeoutMs: number;
  maxConcurrency: number;
}

/**
 * Accept only http(s) loopback URLs. The backend must never be pointed at
 * an Ollama instance reachable from the network, and the browser never
 * talks to Ollama at all.
 */
export function parseOllamaBaseUrl(raw: string | undefined): string {
  const candidate = raw?.trim() || DEFAULT_OLLAMA_URL;
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error("OLLAMA_BASE_URL is not a valid URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("OLLAMA_BASE_URL must use http or https.");
  }
  if (!LOOPBACK_HOSTS.has(url.hostname)) {
    throw new Error("OLLAMA_BASE_URL must point to this machine (127.0.0.1, localhost or ::1).");
  }
  return url.origin;
}

function positiveInt(raw: string | undefined, fallback: number, max: number): number {
  const value = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(value) || value < 1) return fallback;
  return Math.min(value, max);
}

export function getOllamaConfig(env: NodeJS.ProcessEnv = process.env): OllamaConfig {
  return {
    baseUrl: parseOllamaBaseUrl(env.OLLAMA_BASE_URL),
    preferredModel: env.OLLAMA_MODEL?.trim() || null,
    contextLength: positiveInt(env.OLLAMA_CONTEXT_LENGTH, 4096, 131072),
    requestTimeoutMs: positiveInt(env.OLLAMA_TIMEOUT_MS, 120_000, 600_000),
    maxConcurrency: positiveInt(env.OLLAMA_MAX_CONCURRENCY, 1, 4),
  };
}
