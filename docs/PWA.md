# Install and offline use

| Part | Location |
| --- | --- |
| Manifest (`/manifest.webmanifest`) | `src/app/manifest.ts` |
| Icons | `public/icons/` (regenerate with `npx tsx scripts/generate-icons.tsx`) |
| Service worker | `public/sw.js`, registered by `src/components/pwa/service-worker-registrar.tsx` |
| Page-side cache helpers | `src/lib/pwa/offline-cache.ts` |
| Offline page | `src/app/offline/page.tsx` |
| Drafts and sync | `src/features/workspace/drafts.ts`, `src/features/workspace/store.ts` |
| Sync indicator, offline banner | `src/components/layout/sync-status.tsx` |

## Requirements

Browsers run service workers only on **HTTPS or localhost**, and only in the production build
(`start-production.ps1`; `next dev` does not register it). On the phone that means the Tailscale Serve address
([TAILSCALE_SETUP.md](TAILSCALE_SETUP.md)). On the plain-http LAN address the app works online only and says so
where offline saving is offered.

## What works offline

| Works | How |
| --- | --- |
| Lessons, tracks and other pages opened before | Pages are cached as they load (network first; the cache answers when the laptop cannot be reached, or after 8 s when a copy exists). |
| Whole tracks saved ahead of time | "Save N pages for offline" on a track page stores the track and its lessons with the build files they need. Lessons show "Available offline". |
| Simulators on cached pages | They run in the browser. |
| Editing notes and projects | Edits are kept as drafts on the device and synced later (below). |

| Needs a connection | Why |
| --- | --- |
| AI tutor | Runs on the laptop. |
| Quiz submission | Scores are calculated on the server. |
| External resources | Other websites. |
| Saving to the account | Nothing is shown as saved until Supabase confirms. |

Opening a page that was never cached shows the offline page, which lists what is available on the device.

## Sync, drafts and conflicts

- **Lesson progress:** failed cloud saves are queued and retried (`ProgressStore`, [DATABASE.md](DATABASE.md)).
  Progress only moves forward, so it never conflicts.
- **Notes and project work:** while you type, the editor writes a *draft* to this browser. The draft is
  removed only when a save of exactly that content is confirmed.
  - Closing the tab, a crash or switching notes loses nothing: the editor restores the draft and says so,
    with "Discard changes" (asks first).
  - Save while offline or with the cloud unreachable: the draft is marked **Not synced** and retried when the
    browser reports a connection, when the page becomes visible, every minute, and with "Retry now".
  - Each save says which stored version it started from (`updated_at`). If the cloud copy changed since
    (another device), the save is refused, the newer version is shown, and you choose **Use the saved version**
    or **Keep mine**. Conflicts are never resolved automatically.
- The header shows "N changes not synced" (click to retry). Signing out with unsynced changes asks first;
  they stay on this device for that account.
- Bookmarks, study sessions and the weekly plan are small single actions: a failed save is reported and
  nothing is stored, so you can repeat it.

## Updates and privacy

- The worker is registered as `/sw.js?build=<build id>`, so every build installs a new worker that caches
  the offline page for that build and deletes the previous shell cache.
- Cached pages can contain personal data. The page cache is deleted on sign-out and whenever a different
  account (or signed-out state) uses the browser. API routes, sign-in pages and server actions are never
  cached.
