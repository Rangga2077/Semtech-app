# Running it on Windows every day

The laptop is the server. This page covers starting and stopping it, keeping it reachable, updating it and
what to back up. First-time setup is in [LOCAL_SERVER_SETUP.md](LOCAL_SERVER_SETUP.md).

## Scripts

All scripts live in `scripts/`, run from the project folder, install nothing and never change firewall or
Tailscale settings.

| Script | What it does |
| --- | --- |
| `check-services.ps1` | Read-only report: Node.js, `.env.local`, Supabase reachability, Ollama models and binding, firewall rule for 11434, app port, LAN address, Tailscale and Tailscale Serve. |
| `start-production.ps1 [-Rebuild] [-Port 3000]` | Checks environment, Ollama and Supabase; builds if needed; starts `next start -H 0.0.0.0`; prints the addresses. Stops on unsafe settings. Warns when the build is older than the source. |
| `start-dev.ps1 [-Port 3000]` | Development server with hot reload (no offline support). |
| `stop-services.ps1 [-Ollama] [-WhatIf]` | Stops only the Node.js process serving Next.js on the port. Ollama keeps running unless `-Ollama`. `-WhatIf` shows what would be stopped. |

## Start automatically at sign-in (optional)

Windows Task Scheduler can run the start script when you sign in. Set it up yourself:

1. Open **Task Scheduler** → **Create Task…**
2. General: name `SEMTECH ACADEMY`, **Run only when user is logged on**.
3. Triggers: **New… → At log on** (your user).
4. Actions: **New… → Start a program**
   - Program: `powershell.exe`
   - Arguments: `-NoProfile -ExecutionPolicy Bypass -File "C:\path\to\Semtech-app\scripts\start-production.ps1"`
   - Start in: `C:\path\to\Semtech-app`
5. Conditions: untick **Start the task only if the computer is on AC power** if you want it on battery too.

A console window stays open while the server runs; closing it stops the server.

## Keep it reachable

- **Sleep:** a sleeping laptop cannot answer the phone. While you study on the phone, keep the laptop awake
  (Settings → System → Power → Screen and sleep → "When plugged in, put my device to sleep after: Never"),
  or accept that the phone shows the offline page and saved lessons until the laptop wakes.
- **Network profile:** Private, so the LAN firewall rule applies ([LAN_ACCESS.md](LAN_ACCESS.md)).
- **Tailscale:** set it to start with Windows (tray icon → Preferences → Run at startup).
- **Ollama:** the Windows app starts at sign-in by default. The academy works without it; the tutor then
  shows "offline".

## Update

```powershell
.\scripts\stop-services.ps1
```

```powershell
git pull
```

```powershell
npm install
```

```powershell
.\scripts\start-production.ps1 -Rebuild
```

If the update adds a file to `supabase/migrations/`, run it in the Supabase SQL editor, then run
`supabase/seed.sql` again ([DATABASE.md](DATABASE.md)). Installed phones pick up the new version on their
next visit (each build installs a new service worker).

## Back up

| Data | Where | How |
| --- | --- | --- |
| Signed-in learning data | Supabase | Check which backups your Supabase plan includes (Dashboard → Database → Backups). Independently of that, export now and then with `pg_dump` and the connection string from Project Settings → Database, and export notes and projects as Markdown from the app. |
| Settings | `.env.local` | Keep a private copy (password manager). Never commit it. |
| Demo-mode data | Each browser's storage | Only in that browser. Use cloud mode for anything you want to keep. |

## Logs and privacy

The server prints to its console window only. The app does not log note contents, tutor messages or keys;
error pages show only a reference id (`digest`) that matches the console output.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Port 3000 already in use" | `.\scripts\stop-services.ps1`, then start again. If it says another program owns the port, close that program or use `-Port 3001`. |
| "Build older than …" | `.\scripts\start-production.ps1 -Rebuild` |
| Build fails | Run `npm run check` to see type, lint or test errors. |
| Tutor offline | Start the Ollama app; `ollama list` must show a model. |
| Cloud saves show "Not synced" | Supabase unreachable or the session expired. Changes stay on the device and retry; check `check-services.ps1`. |
