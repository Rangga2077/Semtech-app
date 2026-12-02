# AI tutor and Ollama

The tutor at `/tutor` runs on a local [Ollama](https://ollama.com) server on the laptop. The
browser (laptop or phone) only talks to the academy; the academy's server calls Ollama on
`127.0.0.1:11434`. Ollama is never exposed to the network.

```
Phone / laptop browser ──HTTP──▶ Next.js on 0.0.0.0:3000 ──loopback──▶ Ollama on 127.0.0.1:11434
                                 POST /api/tutor/chat                 POST /api/chat (streaming)
```

## Setup

1. Install Ollama for Windows from ollama.com (the academy never installs software for you).
2. Install at least one model in a terminal. The tutor uses whatever `ollama list` shows; it never
   downloads models by itself. Small models suit a laptop:

   ```powershell
   ollama pull llama3.2:3b
   ```

   `llama3.2:1b` is faster but less accurate. Bigger models answer better but need more RAM/VRAM.
3. Leave Ollama on its default loopback address. **Do not** set `OLLAMA_HOST=0.0.0.0` and do not
   open port 11434 in Windows Firewall. `.\scripts\check-services.ps1` reports the binding and any
   firewall rule for the port, and `.\scripts\start-production.ps1` refuses to start if Ollama listens on
   anything but loopback or `OLLAMA_BASE_URL` is not a loopback address.
4. Optional settings in `.env.local` (see `.env.example`):

   | Variable | Default | Meaning |
   | --- | --- | --- |
   | `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | Must be loopback (127.0.0.1, localhost, ::1); anything else is refused. |
   | `OLLAMA_MODEL` | first installed | Model selected by default, if installed. The learner can switch in the UI. |
   | `OLLAMA_CONTEXT_LENGTH` | `4096` | Context window requested from the model (`num_ctx`), in tokens. |
   | `OLLAMA_TIMEOUT_MS` | `120000` | Whole-request limit, including loading the model. |
   | `OLLAMA_MAX_CONCURRENCY` | `1` | Generations at once; extra requests get a "busy" message. |
   | `TUTOR_DEMO_MODE` | off | See "Access" below. |

5. Smoke test without the UI (streams one short answer through the tutor's own adapter):

   ```powershell
   npx tsx scripts/check-ollama-chat.ts llama3.2:1b
   ```

The first answer after Ollama starts can take a minute or more while the model loads into
memory (measured on this laptop: about 79 s to the first token for `llama3.2:1b` from cold,
then about 1 s for the rest of the reply). Later answers are much faster while the model stays
loaded.

## Access

- **Cloud mode (Supabase configured):** only signed-in users can use the tutor; the API returns
  401 otherwise. Conversations are saved in `tutor_conversations` / `tutor_messages` under RLS.
- **Demo mode (no Supabase):** there is no sign-in, so anyone who can reach port 3000 could use the
  tutor. It is therefore **off** unless you add `TUTOR_DEMO_MODE=on` to `.env.local` and restart.
  Conversations then stay in that browser's `localStorage`. The flag is ignored once Supabase is
  configured. Tailscale or LAN access is not a substitute for sign-in.

## How a question is handled

`POST /api/tutor/chat` (`src/app/api/tutor/chat/route.ts`), in order:

1. Access check (above): 401 signed out, 403 demo mode without the flag.
2. JSON content type required (415 otherwise) and the body validated with Zod
   (`src/features/tutor/types.ts`): mode, optional lesson slug, model name, message ≤ 4000 characters,
   at most 20 earlier turns.
3. Rate limit: 30 questions per user per 10 minutes (429 `rate-limited`).
4. Ollama status: 503 `offline` / `misconfigured`; the chosen model must be in the installed list (404 `model-missing`).
5. Concurrency slot (429 `busy` if the slot is taken).
6. Prompt: system instructions + the selected lesson's excerpt + trimmed history + the question
   (`src/features/tutor/prompt.ts`). The history is trimmed newest-first to fit
   `(OLLAMA_CONTEXT_LENGTH − 1024 reply tokens) × 3 characters`; the lesson excerpt gets at most a third.
7. Cloud: the question is stored first; `persisted` is true only after Supabase confirms.
8. The reply streams back as NDJSON events: `meta`, `delta`…, then `done` (`stop`, `length`,
   `stopped`) or `error` (`timeout`, `failed`, …), each final event carrying `saved`.
   The answer is stored when the stream ends, including a partial answer after Stop.

Stop in the UI aborts the fetch; the route aborts the Ollama request and frees the slot. When
Ollama is offline the page shows setup steps and a link to the selected lesson. No reply is ever
invented.

## What the model sees

- The system prompt: patient instructor for a beginner, explain terms, analogy → principle →
  semiconductor connection → example → check question; never invent facts, formulas or
  manufacturer specifications; say when unsure; no proprietary-equipment claims; no instructions
  for live high-voltage or industrial maintenance work (low voltage only); reply in the interface language.
- The mode instructions: **Explain** (from zero), **Practice** (questions first, answers only after
  the learner replies), **Engineer** (step-by-step training troubleshooting scenario on generic equipment).
- The selected lesson's objectives, summary, key terms, equations and explanation text.
  Knowledge-check questions and answers are never included.
- The conversation so far. Notes are not shared (the notebook arrives in Phase 6, and sharing will be opt-in).

## Replacing the provider

The route depends only on `AiProvider` (`src/lib/ai/types.ts`). `createOllamaProvider` is the one
adapter. Another adapter (for example a hosted API) would implement `streamChat`, read its key from a
server-only environment variable, and be selected in the route. None is included, because the
deployment plan uses local Ollama only and no paid services.
