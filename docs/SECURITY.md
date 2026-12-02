# Security

SEMTECH ACADEMY is a personal app on one laptop, reached from the owner's own devices. The main risks are
other people on the same Wi-Fi or tailnet, a leaked key, one account seeing another's data, and a malicious
page or note trying to run script. This page lists the controls and where they live.

## Authentication and authorization

| Control | Where |
| --- | --- |
| Supabase Auth with cookie sessions (`@supabase/ssr`), refreshed by the proxy on every request | `src/proxy.ts`, `src/lib/supabase/` |
| Personal data requires sign-in in cloud mode; pages show a sign-in notice instead | `src/lib/auth/session.ts` |
| **Row Level Security on every table**; users can read and write only their own rows | `supabase/migrations/`, tested in `tests/integration/rls.test.ts` |
| Server actions identify the user from the session and validate input with Zod; clients never send a user id | `src/features/*/actions.ts` |
| Quiz scores computed in Postgres (security-definer function); client scores are never trusted | `supabase/migrations/20261130090000_quiz_scoring.sql` |
| Clients cannot write `project_submissions.score` (column-level grants) | `supabase/migrations/20261201090000_workspace.sql` |
| The secret key is server-only and never used for normal user actions | `.env.example`, `src/lib/supabase/` |
| Tailscale or LAN reachability is never treated as authentication | design rule |

## Secrets

- Only `NEXT_PUBLIC_SUPABASE_URL` and the **publishable** key reach the browser.
- `SUPABASE_SECRET_KEY` (optional) is server-only; server modules import `server-only`, so importing them in
  client code fails the build.
- `start-production.ps1` refuses to start if a `NEXT_PUBLIC_` variable looks like a secret.
- `.env.local` is git-ignored; no real credentials are committed.

## AI tutor

- Ollama listens on 127.0.0.1 only; `OLLAMA_BASE_URL` must be loopback (`src/lib/ai/ollama-config.ts`).
  The browser never calls Ollama. `check-services.ps1` flags a non-loopback binding or a firewall rule for
  11434; `start-production.ps1` refuses to start with either a non-loopback URL or binding.
- Requests require sign-in (cloud) or the explicit `TUTOR_DEMO_MODE=on` (demo), are rate-limited
  (30 per 10 minutes per user), limited to one generation at a time, size-limited, and must be JSON
  (blocks cross-site form posts).

## Browser protections

| Header / mechanism | Value |
| --- | --- |
| Content-Security-Policy | Per-request nonce for scripts (`'strict-dynamic'`), `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `connect-src` limited to the app and the Supabase project. No `upgrade-insecure-requests`, because the LAN address is http. `src/lib/security/csp.ts` |
| X-Frame-Options | `DENY` |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | camera, microphone, geolocation off |
| Server Actions CSRF check | Origin must match the host; extra allowed origins only from `APP_ALLOWED_ORIGINS` (the Tailscale Serve name, set by the start scripts) |
| Markdown | Notes and tutor replies render Markdown without raw HTML |

## Offline data on the device

- The service worker caches pages you open (and pages you save for offline). They can contain your own data,
  so the page cache is deleted on sign-out and whenever a different account (or no account) uses the browser.
- Unsynced drafts stay in `localStorage`, separated per account. Signing out with unsynced changes asks
  first; the changes are kept for that account on that device.
- API routes, sign-in pages, server actions and other origins are never cached.

## Error messages and logs

- Error pages show a generic message and a reference id only; server error details are not sent to the
  browser.
- No passwords, keys, note contents or tutor messages are logged.

## Engineering safety

Simulations are educational approximations, not models of real or proprietary equipment. Electrical examples
are low-voltage only; there are no instructions for unsupervised industrial maintenance or high-vacuum
servicing. Lessons and project briefs say so where it matters.

## Known limits

- In demo mode there are no accounts: anyone who can reach port 3000 can use the app on that browser's data.
- The rate limiter is in memory (one server process); it resets when the server restarts.
- Backups depend on the Supabase plan; keep your own exports ([WINDOWS_DEPLOYMENT.md](WINDOWS_DEPLOYMENT.md)).
