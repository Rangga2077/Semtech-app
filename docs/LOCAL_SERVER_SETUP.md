# Local server setup

SEMTECH ACADEMY runs on the Windows 11 laptop. The laptop serves the app on port 3000, Supabase Cloud stores
signed-in data, and Ollama runs the AI tutor locally. Nothing is hosted publicly.

```
Laptop browser ─────────────┐
Phone, same Wi-Fi (http) ───┼──▶ Next.js on 0.0.0.0:3000 ──▶ Supabase Cloud (https)
Phone, tailnet (https) ─────┘            └──loopback──▶ Ollama on 127.0.0.1:11434
```

## 1. Install the prerequisites (once)

You install these yourself; no script installs software or downloads models.

| Software | Why | Check |
| --- | --- | --- |
| Node.js 20.9 or newer (LTS) | Runs the app | `node --version` |
| Git | Updates | `git --version` |
| Ollama for Windows (optional) | AI tutor | `ollama list` |
| Tailscale (optional) | Phone access away from home, HTTPS for offline mode | [TAILSCALE_SETUP.md](TAILSCALE_SETUP.md) |

## 2. Get the code and dependencies

```powershell
git clone https://github.com/Rangga2077/Semtech-app.git
```

```powershell
cd Semtech-app
```

```powershell
npm install
```

## 3. Configure

```powershell
Copy-Item .env.example .env.local
```

- **Demo mode:** leave the Supabase values empty. Everything works and data stays in each browser.
- **Cloud mode:** create the Supabase project and fill in `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the *publishable* key, `sb_publishable_…`). Run the migrations
  and the seed: [DATABASE.md](DATABASE.md).
- **AI tutor:** install a model ([OLLAMA_SETUP.md](OLLAMA_SETUP.md)). Keep `OLLAMA_BASE_URL` on
  `http://127.0.0.1:11434`.

`.env.local` is ignored by git. Never commit it, and never put a secret key in a `NEXT_PUBLIC_` variable
(those are sent to every browser). `start-production.ps1` refuses to start if it finds one.

## 4. Run

| Purpose | Command |
| --- | --- |
| Check everything (read-only) | `.\scripts\check-services.ps1` |
| Daily use (production build) | `.\scripts\start-production.ps1` |
| After pulling updates | `.\scripts\start-production.ps1 -Rebuild` |
| Development (hot reload) | `.\scripts\start-dev.ps1` |
| Stop the server | `.\scripts\stop-services.ps1` (add `-Ollama` to stop Ollama too) |

If PowerShell refuses to run scripts ("running scripts is disabled"), allow local scripts for your user once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

`start-production.ps1` checks the environment variables, Ollama (running, models, loopback binding), Supabase
(configured and reachable), builds if there is no build yet, starts `next start` on `0.0.0.0:3000`, and
prints the laptop, LAN and Tailscale addresses. Problems that would be unsafe (a secret in a public variable,
Ollama on a non-loopback address or listening on the network) stop it; anything else is a warning.

Production is faster and more stable than development, and it is the only mode with offline support (the
service worker is not registered by `next dev`).

## 5. Open it

- Laptop: http://localhost:3000
- Phone on the same Wi-Fi: [LAN_ACCESS.md](LAN_ACCESS.md)
- Phone anywhere, with HTTPS: [TAILSCALE_SETUP.md](TAILSCALE_SETUP.md)

Keeping it running every day (auto-start, sleep, updates, backups): [WINDOWS_DEPLOYMENT.md](WINDOWS_DEPLOYMENT.md).
