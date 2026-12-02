# Acceptance checklist

Status at the end of Phase 7 (2026-12-02). **Verified** means checked on this laptop, by automated tests
or in the browser. **Needs your devices** means it depends on a Supabase project or the Android phone,
which do not exist in this setup yet; the steps to check it are given.

## MVP acceptance (spec section 19)

| Criterion | Status | Evidence |
| --- | --- | --- |
| Application starts locally | Verified | `start-production.ps1` / `next start`; `npm run build` passes |
| Dashboard renders correctly | Verified | Browser, desktop and 375 px |
| Responsive layout on laptop and Android | Verified at phone width (375 px, no sideways scroll) | Not yet on a real Android phone |
| English/Indonesian switching | Verified | Header switch; `tests/unit/i18n.test.ts` keeps both message files identical in keys |
| Learning tracks are navigable | Verified | Browser; `tests/e2e/learning.spec.ts` |
| Lessons contain actual educational content | Verified | 24 lessons (3 per track), [CURRICULUM.md](CURRICULUM.md) |
| Progress persists | Verified in demo mode; cloud logic tested | `tests/unit/progress.test.ts`, RLS tests on a local Postgres |
| Quizzes calculate scores correctly | Verified | Server-side scoring, `tests/integration/quiz-scoring.test.ts` |
| At least three simulations work | Verified | Five simulators, `tests/unit/simulations.test.ts` |
| AI tutor has a working provider or clear setup state | Verified | Streams from local Ollama (`scripts/check-ollama-chat.ts`); clear offline/setup states |
| Resource links work | Verified 2026-12-01 | `scripts/verify-resources.ts`; bot-checked sites confirmed in a browser |
| Notes can be created and edited | Verified | Browser (create, edit, recover draft, save); unit tests |
| Database security policies implemented | Verified on a local Postgres | `tests/integration/rls.test.ts`, `workspace.test.ts` |
| No API secrets exposed | Verified | Only `NEXT_PUBLIC_` URL and publishable key reach the browser; `start-production.ps1` blocks secrets in public variables |
| No major TypeScript errors | Verified | `npm run typecheck` |
| Core workflows have automated tests | Verified | 281 Vitest tests; Playwright specs in `tests/e2e/` (need `npx playwright install chromium` once) |

## Deployment acceptance (override section I)

| Test | Status | How to check |
| --- | --- | --- |
| Laptop can open the application | Verified | http://localhost:3000 |
| Android over the same Wi-Fi | **Needs your devices** | [LAN_ACCESS.md](LAN_ACCESS.md). The server listens on 0.0.0.0:3000 (checked by `check-services.ps1`). |
| Android through Tailscale on another network | **Needs your devices** | [TAILSCALE_SETUP.md](TAILSCALE_SETUP.md). Tailscale is not installed on this laptop yet. |
| Supabase authentication works | **Needs your devices** | Create the project ([DATABASE.md](DATABASE.md)), register, sign in. |
| Learning progress persists in Supabase | **Needs your devices** | Finish a lesson section, reload on the phone: same progress. |
| RLS prevents cross-user access | Verified on a local Postgres with the real migrations | Repeat with two accounts once the project exists. |
| AI tutor communicates with local Ollama | Verified | Streaming adapter tested against llama3.2:1b on this laptop |
| Ollama is not publicly accessible | Verified | Listens on 127.0.0.1 only, no firewall rule for 11434 (`check-services.ps1`); app refuses non-loopback URLs |
| The app handles Ollama being offline | Verified | Tutor shows offline state; `start-production.ps1` warns and still starts |
| The app handles Supabase connectivity errors | Verified by tests | Failed loads show "could not load", failed saves stay on the device as "Not synced" and retry (`tests/unit/offline-sync.test.ts`, `progress.test.ts`) |
| Cached lessons remain accessible offline | Verified | Production build, server stopped: saved lessons and tracks open and run; unsaved pages show the offline page |
| Unsynced data is not silently discarded | Verified | Drafts survive reloads; pending saves retry; conflicts wait for the learner; sign-out asks first |
| Production build succeeds | Verified | `npm run build` |

## Still open

- Simulator F (troubleshooting lab) from spec section 8 and saving simulator attempts to
  `simulation_attempts` are not built yet.
- The Android and Supabase checks above, once those exist.
