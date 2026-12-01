import "server-only";
import { z } from "zod";
import { getOllamaConfig } from "./ollama-config";

const tagsSchema = z.object({
  models: z.array(
    z.object({
      name: z.string(),
      details: z.object({ parameter_size: z.string().optional() }).partial().optional(),
    }),
  ),
});

export interface OllamaModelInfo {
  name: string;
  parameterSize: string | null;
}

export type OllamaStatus =
  | { state: "online"; models: OllamaModelInfo[] }
  | { state: "offline" }
  | { state: "misconfigured"; reason: string };

/** Ask the local Ollama which models are installed. Never throws. */
export async function getOllamaStatus(timeoutMs = 1500): Promise<OllamaStatus> {
  let baseUrl: string;
  try {
    baseUrl = getOllamaConfig().baseUrl;
  } catch (error) {
    return { state: "misconfigured", reason: error instanceof Error ? error.message : "Invalid configuration" };
  }

  try {
    const response = await fetch(`${baseUrl}/api/tags`, {
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return { state: "offline" };
    const parsed = tagsSchema.safeParse(await response.json());
    if (!parsed.success) return { state: "offline" };
    return {
      state: "online",
      models: parsed.data.models.map((model) => ({
        name: model.name,
        parameterSize: model.details?.parameter_size ?? null,
      })),
    };
  } catch {
    return { state: "offline" };
  }
}
