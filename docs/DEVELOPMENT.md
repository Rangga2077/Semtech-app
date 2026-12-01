# Development

## Requirements

- Node.js 20.9+ (tested on 25.7), npm 11
- Optional: Ollama (for the AI tutor), Supabase project (for cloud data), Tailscale (for remote phone access)

## This is Next.js 16

Read `node_modules/next/dist/docs/` before relying on older Next.js knowledge. Notable here:
middleware is now `src/proxy.ts` (export `proxy`), `LayoutProps<"/">` / `PageProps` are generated
global types (`npx next typegen`), and the Cache Components model is disabled (see ARCHITECTURE.md).

## Design tokens

`src/styles/tokens.css` defines every colour for the dark (default) and light themes.
`src/app/globals.css` maps them to Tailwind utilities:

| Token | Utility | Use |
| --- | --- | --- |
| `canvas` / `surface` / `raised` / `sunken` / `overlay` | `bg-canvas` … | Page, panels, nested blocks, wells, sheets |
| `line` / `line-strong` | `border-line` … | Dividers / control borders (≥ 3:1) |
| `fg` / `muted` / `subtle` | `text-fg` … | Primary, secondary, tertiary text (all ≥ 4.5:1) |
| `accent`, `on-accent`, `accent-soft` | `bg-accent` … | Primary action, focus, selection |
| `success` / `warning` / `danger` / `info` (+ `-soft`) | `text-success` … | Status only, always with a word |

Rules: no raw hex values in components; status never relies on colour alone (`StatusBadge`
always has text); numbers in readouts use `.numeric` (tabular figures); IBM Plex Sans for UI,
IBM Plex Mono for codes and readouts. Panels are flat (border, no shadow).

## Internationalisation

- All UI strings live in `src/lib/i18n/messages/en.json` and `id.json`; never write a string inline.
- Both files must have identical keys (enforced by `tests/unit/i18n.test.ts`).
- Message keys are type-checked (`src/types/next-intl.d.ts`).
- Long-form content (curriculum, lessons) is data with `{ en, id }` fields (`LocalizedText`).
- Keep standard engineering terms in English inside Indonesian text where practitioners use them
  (e.g. "equipment engineer", "seal", "PLC").

## Data honesty

The dashboard reads `getLearnerSnapshot()` (`src/features/progress/learner-snapshot.ts`).
Show only recorded values; when there are none, render an `EmptyState`. Never invent metrics.

## Testing

```powershell
npm run check                    # typecheck + lint + unit tests
npx playwright install chromium  # once, downloads the test browser
npm run test:e2e                 # desktop + Pixel 7 profiles
```

Unit tests import `server-only` modules through an alias to an empty module (`vitest.config.mts`).
