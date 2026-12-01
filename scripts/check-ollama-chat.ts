/**
 * Smoke test for the tutor's Ollama adapter against the local server:
 *   npx tsx scripts/check-ollama-chat.ts [model]
 * Streams one short answer using the same provider, prompt builder and
 * limits as the tutor route. Read-only: it never installs or pulls models.
 */
import { createOllamaProvider } from "../src/lib/ai/ollama-provider";
import { getOllamaConfig } from "../src/lib/ai/ollama-config";
import { buildChatMessages } from "../src/features/tutor/prompt";
import { TUTOR_LIMITS } from "../src/features/tutor/types";

async function main() {
  const config = getOllamaConfig();
  const tags = (await (await fetch(`${config.baseUrl}/api/tags`)).json()) as { models: { name: string }[] };
  const model = process.argv[2] ?? config.preferredModel ?? tags.models[0]?.name;
  if (!model) throw new Error("No models installed. Install one with `ollama pull <model>` first.");
  console.log(`Ollama ${config.baseUrl} · model ${model} · ctx ${config.contextLength}`);

  const messages = buildChatMessages({
    mode: "explain",
    locale: "en",
    lesson: null,
    history: [],
    message: "In two sentences: what is voltage?",
    contextLength: config.contextLength,
  });
  const started = Date.now();
  let first = 0;
  for await (const chunk of createOllamaProvider(config.baseUrl).streamChat({
    model,
    messages,
    contextLength: config.contextLength,
    maxReplyTokens: TUTOR_LIMITS.maxReplyTokens,
    temperature: 0.4,
    signal: AbortSignal.timeout(config.requestTimeoutMs),
  })) {
    if (chunk.type === "text") {
      first ||= Date.now();
      process.stdout.write(chunk.text);
    } else {
      console.log(`\n[done: ${chunk.reason}; first token ${first - started} ms, total ${Date.now() - started} ms]`);
    }
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? `${error.name}: ${error.message}` : error);
  process.exit(1);
});
