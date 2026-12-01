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
| 7 | PWA, offline sync, polish, deployment scripts | Next |

Unbuilt sections appear in the navigation as "Soon" and are not links.

## Quick start

```powershell
npm install
Copy-Item .env.example .env.local   # optional: leave Supabase empty for demo mode
# Cloud mode: create the Supabase project and run the migration + seed (docs/DATABASE.md)
.\scripts\start-dev.ps1             # or: npm run dev
```

Open http://localhost:3000. The script prints the LAN and Tailscale URLs for the phone.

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
| `.\scripts\check-services.ps1` | Read-only health report: Node, Supabase, Ollama binding, firewall, LAN, Tailscale |

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): structure, data flow, key decisions
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md): conventions, i18n, design tokens, testing
- [docs/DATABASE.md](docs/DATABASE.md): Supabase setup, schema, RLS, seeding, progress sync
- [docs/CURRICULUM.md](docs/CURRICULUM.md): lesson format, writing rules, status
- [docs/SIMULATIONS.md](docs/SIMULATIONS.md): simulator models, assumptions and limits
- [docs/OLLAMA_SETUP.md](docs/OLLAMA_SETUP.md): AI tutor setup, access rules, request flow, prompt
- [docs/WORKSPACE.md](docs/WORKSPACE.md): resource library, notebook, projects, study schedule

## Safety

Simulations are educational approximations, not models of real industrial equipment.
Electrical examples are low-voltage only. Nothing here is a maintenance procedure.
