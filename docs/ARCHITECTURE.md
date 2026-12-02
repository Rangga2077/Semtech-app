# Architecture

## Deployment shape

```
Android phone ──(same Wi-Fi or Tailscale)──┐
Laptop browser ────────────────────────────┤
                                           ▼
                     Next.js on the laptop, 0.0.0.0:3000
                     ├── Server Components / Route Handlers / Server Actions
                     │     ├── Supabase Cloud (Postgres + Auth + Storage), RLS enforced
                     │     └── Ollama at 127.0.0.1:11434 (loopback only)
                     └── Browser bundle: never talks to Ollama, never holds secrets
```

- **Application host:** the Windows 11 laptop runs Next.js (dev or production).
- **Data:** Supabase Cloud is the source of truth for signed-in data. Without Supabase keys
  the app runs in **demo mode**: it renders fully, shows a "Demo" badge, and keeps data on the device.
- **AI:** Ollama runs on the laptop. Only server code calls it, and `OLLAMA_BASE_URL` is
  rejected unless it is a loopback address (`src/lib/ai/ollama-config.ts`).
- **Remote access:** same-Wi-Fi LAN or the private tailnet. No public port forwarding.
  Tailscale connectivity is never treated as authentication.

## Code layout

```
src/
  app/                 Routes (App Router). (academy)/ holds the signed-in shell.
  components/
    ui/                Primitives: Button, Panel, StatusBadge, ProgressBar, EmptyState
    layout/            AppShell, Sidebar, Header, MobileNav, LanguageSwitcher, ThemeToggle
    dashboard/         Dashboard panels
  features/            Business logic per domain (progress, curriculum, workspace, resources, tutor…), no JSX
  lib/
    i18n/              Locale config, request config, messages (en.json, id.json), server action
    supabase/          env validation, browser client, server client, proxy session refresh, health
    ai/                Provider interface, Ollama adapter (streaming), loopback guard, status, concurrency
    utils/             cn(), formatting helpers
  data/                Static bilingual content: curriculum outline, weekly plan, projects
  hooks/               Client hooks (online status)
  styles/tokens.css    Design tokens: the single source for colour and theme
  proxy.ts             Next 16 "proxy" (formerly middleware): refreshes the Supabase session
tests/
  unit/ integration/ e2e/
scripts/               PowerShell: start-dev, start-production, stop-services, check-services (+ shared helpers)
public/                Service worker (sw.js) and app icons
```

Business logic lives in `features/` and `lib/` as plain functions so it can be unit tested;
components only render.

## Key decisions

| Decision | Why |
| --- | --- |
| Next.js 16.4, App Router, React 19, TypeScript strict (+ `noUncheckedIndexedAccess`) | Spec; current stable |
| **`cacheComponents: false`** | Every academy page is per-user and dynamic (cookies for session, locale, theme). next-intl 4.16 has no Cache Components support yet. Revisit when it does; Next says it becomes the default in the next major. |
| Locale in a cookie (`NEXT_LOCALE`), not the URL | Short URLs to type on the phone; switching language only changes the cookie and refreshes server components, so client state (simulators, drafts) survives. First visit negotiates from `Accept-Language`. |
| Theme in a cookie (`semtech-theme`), read on the server | `<html data-theme>` is correct in the first byte, so there's no flash. Dark is the default. |
| Supabase via `@supabase/ssr`: separate browser / server clients, publishable key only | Cookie sessions for SSR; RLS applies to every user query. The optional `SUPABASE_SECRET_KEY` is server-only and reserved for narrow admin tasks such as seeding. |
| Status checks run on the server per request | The dashboard shows *measured* state (Supabase health endpoint, Ollama `/api/tags`), never assumed state. |
| Unbuilt sections are labelled, not linked | No dead navigation and no placeholder pages. |
| `allowedDevOrigins`: `**.ts.net` + `DEV_ALLOWED_ORIGINS` | The dev server blocks unknown origins; `start-dev.ps1` adds the LAN/Tailscale addresses. |

## Data modes

| Mode | When | Lesson progress lives in |
| --- | --- | --- |
| `device` (demo) | No Supabase keys | `localStorage` only |
| `signed-out` | Supabase configured, no session | Not recorded; the UI asks to sign in |
| `cloud` | Signed in | Supabase `user_progress` (RLS); failed saves queued in `localStorage` and retried |

`src/app/(academy)/layout.tsx` resolves the mode, loads cloud progress on the server, and
mounts `ProgressProvider`, a thin React wrapper over the framework-free `ProgressStore`
(`src/features/progress/progress-store.ts`). Lesson content is rendered from the bundled
source; database ids are derived from slugs (UUID v5) so progress rows reference seeded lessons.

## Security baseline

Full list: [SECURITY.md](SECURITY.md). Since Phase 7 every page also gets a nonce-based Content-Security-Policy
from `src/proxy.ts` (`src/lib/security/csp.ts`).


- Security headers on every response (`nosniff`, `DENY` framing, strict referrer, permissions policy).
- `poweredByHeader` off.
- Server-only modules import `server-only`, so importing them from client code fails the build.
- Server action input validated with Zod.
- Quiz answer keys never reach the browser before submission; cloud scores are computed and recorded in
  Postgres by a security-definer function (see DATABASE.md). Quiz submissions are rate-limited
  (`src/lib/rate-limit.ts`, reused for the AI tutor).

## AI tutor (Phase 5)

`/tutor` → `POST /api/tutor/chat` → `AiProvider` (`createOllamaProvider`) → Ollama on loopback.
The route checks access (signed in, or demo mode with `TUTOR_DEMO_MODE=on`), validates input, rate-limits,
confirms the model is installed, takes the single concurrency slot, builds the prompt with the selected
lesson as context, and streams NDJSON back. Cloud conversations are stored under RLS; demo conversations stay
in `localStorage`. Details: [OLLAMA_SETUP.md](OLLAMA_SETUP.md).

## Learner workspace (Phase 6)

Notes, bookmarks, project work, the study log and the weekly plan share one client store,
`WorkspaceStore` (`src/features/workspace/store.ts`), mounted by `WorkspaceProvider` in the academy layout
next to the progress and quiz providers. It talks to a `WorkspaceBackend`: server actions in cloud mode,
`localStorage` in demo mode. The snapshot changes only after the backend confirms a write, so nothing is
shown as saved early. Pure rules (`schedule.ts`, `markdown-export.ts`, `features/resources/library.ts`) are
unit-tested. Details: [WORKSPACE.md](WORKSPACE.md).

## Offline, PWA and deployment (Phase 7)

- **PWA:** manifest (`src/app/manifest.ts`), icons, and a hand-written service worker (`public/sw.js`): network
  first for pages with a cache fallback, cache first for hashed build files, an offline page, and nothing cached
  for API routes, auth or server actions. It runs only in production builds on HTTPS or localhost. The page
  cache is cleared on sign-out and when the account changes. Details: [PWA.md](PWA.md).
- **Sync:** `WorkspaceStore` keeps note/project drafts in `localStorage`, retries pending ones, and stops at
  conflicts for the learner to decide. The providers now wrap `AppShell` so the header can show
  "N changes not synced".
- **Error states:** `error.tsx` (academy and root), `not-found.tsx`, `global-error.tsx`. No `loading.tsx`:
  it would make Next stream a 200 before `notFound()`, and the service worker would cache error pages.
- **Deployment:** `scripts/start-production.ps1`, `stop-services.ps1`, `check-services.ps1`;
  [LOCAL_SERVER_SETUP.md](LOCAL_SERVER_SETUP.md), [WINDOWS_DEPLOYMENT.md](WINDOWS_DEPLOYMENT.md),
  [LAN_ACCESS.md](LAN_ACCESS.md), [TAILSCALE_SETUP.md](TAILSCALE_SETUP.md).
