# Learner workspace

Phase 6 adds four sections that turn lessons into personal work: the resource library, the
engineering notebook, guided projects and the study schedule. All four work in demo mode (data in this
browser) and in cloud mode (data in Supabase under RLS). When Supabase is configured but nobody is signed
in, they ask the learner to sign in (the library stays browsable).

| Part | Location |
| --- | --- |
| Types, validation, limits | `src/features/workspace/types.ts` |
| Store (client) and provider | `src/features/workspace/store.ts`, `src/components/workspace/workspace-provider.tsx` |
| Demo backend (`localStorage`) | `src/features/workspace/device-backend.ts` |
| Cloud reads and writes | `src/features/workspace/cloud.ts`, `src/features/workspace/actions.ts` |
| Schedule arithmetic | `src/features/workspace/schedule.ts` |
| Markdown export | `src/features/workspace/markdown-export.ts` |
| Resource catalogue and library | `src/data/resources/catalog.ts`, `src/features/resources/library.ts` |
| Project briefs | `src/data/projects/projects.ts` |
| Pages | `src/app/(academy)/{resources,notebook,projects,schedule}/` |
| Tests | `tests/unit/workspace.test.ts`, `tests/integration/workspace.test.ts` |

## Resource library (`/resources`)

- 33 curated resources plus every reference cited in a lesson, merged by URL (77 in total). Sources include
  MIT OpenCourseWare, OpenStax, Khan Academy, All About Circuits, Kurt J. Lesker, Lam Research's public
  process pages, ASQ, NIST/SEMATECH, OpenPLC, Cisco Networking Academy and the Python, pandas and
  Matplotlib documentation.
- Each entry has title, publisher, URL, language, topic (track), difficulty, estimated time (a rough
  figure from the resource's structure, or none), type, free/paid (and whether a free account is needed)
  and the date the link was verified. Descriptions are the academy's own words; nothing is copied.
- A link is marked verified only after it was opened and showed the named resource. On 2026-12-01 all
  curated links were checked; Khan Academy and ASQ answer scripts with a bot check, so they were confirmed
  in a browser. **Not included:** Applied Materials (only a corporate home page could be reached) and
  OpenLearn (down for scheduled maintenance at the time). Add them once a public page can be verified.
- Search (title, publisher, description in both languages, related lesson titles), filters (topic, type,
  level, language, free only, bookmarked only), bookmarks, related-lesson links, and "Recommended": curated
  then lesson resources for the learner's current and next lesson, skipping bookmarked ones.
- Re-check links any time with `npx tsx scripts/verify-resources.ts`. It reports `ok`, `CHECK` (bot check:
  open in a browser) or `FAIL`, and never edits verification dates.

## Engineering notebook (`/notebook`)

- Notes with title, Markdown content, tags and an optional linked lesson. Search and tag filter.
- Preview renders GitHub-flavoured Markdown (tables, task lists) and formulas with KaTeX: `$V = IR$` inline,
  `$$P = VI$$` as a block. Raw HTML is not rendered.
- "Insert template" adds the seven questions from the spec (What is it? … My understanding).
- Bookmarked resources and lessons appear under "Bookmarked references" with "Insert link".
- Export one note or all (filtered) notes as Markdown.
- Lessons have "Add a note" (`/notebook?new=1&lesson=…`) and a bookmark button.
- Unsaved changes are kept as a draft in this browser (see [PWA.md](PWA.md)), so switching notes or closing
  the tab loses nothing; the list marks notes with a draft, and "Discard changes" asks first.
- Conflicts: if the note changed in another tab or device since the editor loaded it, saving is refused
  and the learner chooses "use the saved version" or "keep mine" (which replaces it knowingly). Project work
  has the same check.

## Projects (`/projects`, `/projects/[slug]`)

Six briefs (P01 circuit, P02 vacuum diagram, P03 PLC test plan, P04 process flow, P05 Python
monitoring script, P06 five troubleshooting cases), each with objectives, prerequisites (lessons and
simulators), safety notes where relevant, instructions, a task checklist, expected results (hidden until
opened), a Markdown submission template, a three-level rubric for self-assessment and reflection questions.
Numbers in the expected results of P01, P02 and P04 are checked against the simulator models by tests.

The workspace stores ticked tasks, the work, the reflection and the status (draft or submitted; submitted
can be reopened). Nothing is graded automatically, and clients can never write a score. "Export .md"
downloads the brief's objectives, the task checklist, the work and the reflection.

## Study schedule (`/schedule`)

- Default plan from the spec (Mon–Thu 45 min, Fri 30 min, Sat and Sun 2 h; goal 7 h 30 min). The learner
  can move, add and remove sessions and change the weekly goal; "Default plan" restores it.
- "Mark done" logs a planned session; "Log a study session" records any session (date, minutes, activity,
  note). A planned session counts as done when a logged session with the same focus exists that day.
- Week view with previous weeks, weekly progress against the goal, and an eight-week history.
- No streaks and no "missed" markers: past days without sessions are simply empty, and the copy says the
  plan carries on.
- Dates use the viewer's own time zone and are computed in the browser only.

## Dashboard

"This week" (study time against the goal, next planned sessions), "Projects" (status and ticked tasks per
project) and "Recent notes" now read the workspace. They show empty states, never invented numbers.

## Drafts and offline sync (Phase 7)

Note and project edits are kept as drafts in the browser until a save is confirmed, queued when the cloud
cannot be reached, and checked for conflicts on every save. Details: [PWA.md](PWA.md).
