# Database

Supabase Cloud (PostgreSQL + Auth) is the source of truth for signed-in data.
Schema: [`supabase/migrations/`](../supabase/migrations/), applied in filename order:

1. `20261129120000_initial_schema.sql`: all tables, constraints, triggers, RLS
2. `20261130090000_quiz_scoring.sql`: the `submit_quiz_attempt` scoring function
Seed: [`supabase/seed.sql`](../supabase/seed.sql), generated from the curriculum source.

## Setting up a Supabase project (once)

1. Create a free project at supabase.com. Note the **Project URL** and the **publishable key**
   (Project Settings → API keys).
2. Put them in `.env.local` (copy `.env.example`): `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Restart the dev server.
3. Open **SQL Editor** in the Supabase dashboard and run, in order:
   1. each file in `supabase/migrations/`, in filename order
   2. the contents of `supabase/seed.sql`
4. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: add `http://localhost:3000/auth/callback`, plus the LAN and Tailscale
     addresses you open the app with, e.g. `http://192.168.68.53:3000/auth/callback` and
     `http://<laptop>.<tailnet>.ts.net:3000/auth/callback`.
5. Run `.\scripts\check-services.ps1`: "Supabase reachable" should be OK.

The Supabase CLI works too (`supabase db push`, then run the seed), but is not required.

## Re-seeding

The seed is idempotent: every row has a fixed id (UUID v5 derived from its slug), and each
statement is an upsert. After editing lesson content:

```powershell
npm run db:seed:generate
```

Then run `supabase/seed.sql` in the SQL editor again. `npm run check` fails if `seed.sql` is
out of date with the source. Lessons removed from the source are **not** deleted from the
database by the seed (deletion would cascade to progress); remove them deliberately.

## Tables

| Group | Tables |
| --- | --- |
| Account | `profiles`, `user_preferences` (created by the `on_auth_user_created` trigger) |
| Curriculum (public, read-only) | `tracks`, `modules`, `lessons`, `quizzes`, `questions`, `resources`, `lesson_resources`, `projects`, `simulations` |
| Personal (owner-only) | `user_progress`, `quiz_attempts`, `project_submissions`, `simulation_attempts`, `notes`, `bookmarks`, `study_sessions`, `tutor_conversations`, `tutor_messages` |

All ids are `uuid`, all timestamps `timestamptz`. `updated_at` is maintained by triggers.
`lessons.content_en` / `content_id` hold the structured lesson body (JSON) per language.

## Security model (RLS)

- RLS is enabled on **every** table.
- Curriculum: `select` for `anon` and `authenticated` where `published`; no insert/update/delete
  grants at all. Content changes go through the seed (run as the database owner).
- Personal tables: each policy checks `user_id = auth.uid()` (`tutor_messages` via the owning
  conversation). `anon` has no privileges on personal tables.
- `questions.correct_answer` and the explanations are not selectable by clients (column grants).
- `quiz_attempts` has no client insert. Attempts are recorded only by `submit_quiz_attempt(quiz_id, answers)`, a
  `security definer` function that scores the answers against `questions.correct_answer` and inserts the row
  for `auth.uid()`. A forged score is impossible even with a direct API call. `anon` cannot execute it.
- `lessons.content_*` (public) never contains the knowledge check; answers and explanations exist only in
  `questions`.
- `project_submissions.score` cannot be set or changed by clients (insert policy + column grants).
- The app never uses a secret/service key for user actions; all of them run as the user, with RLS.

These rules are tested against a real Postgres engine (PGlite) in
`tests/integration/rls.test.ts`, including cross-user reads, writes and deletes.

## How the app uses curriculum rows

Lesson content is rendered from the bundled source (`src/data/curriculum`), so lessons work
offline and in demo mode. The database copy exists for relational integrity and future
features: `user_progress.lesson_id` references `lessons.id`, and the app computes that id from
the lesson slug with the same UUID v5 function the seed uses (`src/features/curriculum/ids.ts`).
If progress saving reports "not seeded", run the seed.

## Progress sync

- Progress is **monotonic**: percentages only rise, a completed lesson stays completed, the
  newest reading position wins (`src/features/progress/rules.ts`). Merging two devices' copies
  therefore never loses work, so progress needs no manual conflict resolution.
- The server action re-reads the stored row and applies the merge itself; the client never
  supplies a user id or forces a lower value.
- The UI shows "Saved to cloud" only after Supabase confirms. Failed saves are kept in
  `localStorage` (`semtech:progress-pending:v1`), shown as "Not synced", and retried on
  reconnect, on reload, or with "Retry now".
- Demo mode (no Supabase keys) keeps progress in `localStorage` (`semtech:progress:v1`) only.

## Quiz scoring

| Mode | Who scores | Where the attempt is stored |
| --- | --- | --- |
| cloud | `submit_quiz_attempt` in Postgres (authoritative) | `quiz_attempts` |
| demo (device) | server action, from the curriculum source | browser storage (`semtech:quiz-attempts:v1`) |
| signed out | server action, from the curriculum source | not stored |

The browser never receives correct answers or explanations before submitting; the server action returns
them with the score. Submissions are rate-limited (30 per 10 minutes per user). If the cloud call fails,
the learner still sees feedback, and the UI says the attempt was **not** recorded.
