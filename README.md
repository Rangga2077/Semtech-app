# SEMTECH ACADEMY

**Learn. Simulate. Diagnose. Engineer.**

A personal engineering academy that takes a beginner from Information Management to
foundational semiconductor equipment engineering: bilingual (English / Bahasa Indonesia)
lessons, interactive simulators, assessments, projects and a local AI tutor.

It runs on a Windows laptop. Supabase Cloud stores the data, Ollama runs the AI tutor
locally, and the Android phone reaches the laptop over the same Wi-Fi or Tailscale.

## Status

| Phase | Scope | State |
| --- | --- | --- |
| 0 | Repository inspection, plan | Done |
| 1 | Foundation: design tokens, shell, EN/ID, dashboard | Done |
| 2 | Schema + RLS, seed, auth, tracks, lesson viewer, progress; 24 lessons (3 per track) | Done |
| 3 | Assessments: server-side scoring, question bank, score history | Done |
| 4 | Simulation lab: circuit, vacuum, PLC, sensor monitoring, semiconductor process | Done |
| 5 | AI tutor: local Ollama, streaming, Explain/Practice/Engineer modes, saved conversations | Done |
| 6 | Resource library (verified links), notebook with Markdown + formulas, six guided projects, study schedule | Done |
| 7 | Installable PWA, offline lessons, drafts with sync and conflict checks, error pages, CSP, Windows scripts, deployment docs | Done |

Acceptance checklist, with what is verified and what still needs your devices: [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md).

## Quick start

```powershell
npm install
Copy-Item .env.example .env.local   # optional: leave Supabase empty for demo mode
# Cloud mode: create the Supabase project and run the migration + seed (docs/DATABASE.md)
.\scripts\start-production.ps1      # daily use; or .\scripts\start-dev.ps1 while developing
```

Open http://localhost:3000. The script prints the LAN and Tailscale URLs for the phone. Full setup:
[docs/LOCAL_SERVER_SETUP.md](docs/LOCAL_SERVER_SETUP.md).

## Install on your phone

The installed app is a home-screen shortcut to the academy on the laptop, not a separate copy: the laptop
must be on with the academy running. Without it, the phone opens only the pages saved for offline use.
Installing and offline use need **HTTPS**, which Tailscale Serve provides.

1. On the laptop, start the academy: `.\scripts\start-production.ps1`.
2. Install Tailscale on the laptop (tailscale.com/download) and on the phone (Play Store), signed in with
   **the same account**.
3. In the Tailscale admin console → **DNS**: keep **MagicDNS** on and turn on **HTTPS Certificates**.
4. On the laptop, run once (it persists across reboots), then restart the academy so it allows the new address:

   ```powershell
   tailscale serve --bg 3000
   ```

   Use `serve`, never `funnel` (Funnel publishes the site to the whole internet).
5. On the phone, open `https://<laptop>.<tailnet>.ts.net` in Chrome (the start script prints it) →
   menu (⋮) → **Install app** / **Add to Home screen**.
6. To read a track offline, open it and tap **Save N pages for offline**.

Quick test without Tailscale: on the same Wi-Fi, open `http://<laptop-ip>:3000` (printed by the start
script). It works online but cannot be installed or used offline, because it is plain http.

In demo mode (no Supabase), progress and notes stay in each browser, so the phone and the laptop do not
share them. To sync, create the Supabase project ([docs/DATABASE.md](docs/DATABASE.md)) and add
`https://<laptop>.<tailnet>.ts.net/auth/callback` to its redirect URLs.

Details and troubleshooting: [docs/TAILSCALE_SETUP.md](docs/TAILSCALE_SETUP.md),
[docs/LAN_ACCESS.md](docs/LAN_ACCESS.md), [docs/PWA.md](docs/PWA.md).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server on 0.0.0.0:3000 |
| `npm run build` / `npm start` | Production build / server on 0.0.0.0:3000 |
| `npm run typecheck` | TypeScript (strict) |
| `npm run lint` | ESLint |
| `npm test` | Unit and integration tests (Vitest) |
| `npm run test:e2e` | Playwright (run `npx playwright install chromium` once first) |
| `npm run check` | Typecheck, lint, tests, and a check that `supabase/seed.sql` is current |
| `npm run db:seed:generate` | Regenerate `supabase/seed.sql` from the curriculum source |
| `npx tsx scripts/check-ollama-chat.ts [model]` | Stream one answer from local Ollama through the tutor's adapter |
| `npx tsx scripts/verify-resources.ts` | Re-check every resource link (reports only; never edits verification dates) |
| `.\scripts\check-services.ps1` | Read-only health report: Node, Supabase, Ollama binding, firewall, LAN, Tailscale, Tailscale Serve |
| `.\scripts\start-production.ps1 [-Rebuild]` | Check env, Ollama and Supabase, build if needed, start on 0.0.0.0:3000, print the addresses |
| `.\scripts\start-dev.ps1` | Development server with the LAN/Tailscale addresses allowed |
| `.\scripts\stop-services.ps1 [-Ollama]` | Stop the academy server (and optionally Ollama) |
| `npx tsx scripts/generate-icons.tsx` | Regenerate the app icons in `public/icons` |

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): structure, data flow, key decisions
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md): conventions, i18n, design tokens, testing
- [docs/DATABASE.md](docs/DATABASE.md): Supabase setup, schema, RLS, seeding, progress sync
- [docs/CURRICULUM.md](docs/CURRICULUM.md): lesson format, writing rules, status
- [docs/SIMULATIONS.md](docs/SIMULATIONS.md): simulator models, assumptions and limits
- [docs/OLLAMA_SETUP.md](docs/OLLAMA_SETUP.md): AI tutor setup, access rules, request flow, prompt
- [docs/WORKSPACE.md](docs/WORKSPACE.md): resource library, notebook, projects, study schedule
- [docs/PWA.md](docs/PWA.md): install, offline use, drafts, sync and conflicts
- [docs/LOCAL_SERVER_SETUP.md](docs/LOCAL_SERVER_SETUP.md): first-time setup on the laptop
- [docs/WINDOWS_DEPLOYMENT.md](docs/WINDOWS_DEPLOYMENT.md): scripts, auto-start, updates, backups
- [docs/LAN_ACCESS.md](docs/LAN_ACCESS.md): phone on the same Wi-Fi
- [docs/TAILSCALE_SETUP.md](docs/TAILSCALE_SETUP.md): phone anywhere, HTTPS with Tailscale Serve
- [docs/SECURITY.md](docs/SECURITY.md): controls, secrets, CSP, offline data, known limits
- [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md): MVP and deployment acceptance checklist

## Safety

Simulations are educational approximations, not models of real industrial equipment.
Electrical examples are low-voltage only. Nothing here is a maintenance procedure.
