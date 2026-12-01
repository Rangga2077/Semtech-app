-- SEMTECH ACADEMY: Phase 6 workspace (projects, notebook, schedule)
-- Run after 20261130090000_quiz_scoring.sql, then re-run supabase/seed.sql.

-- Project work: which checklist tasks are done, and the learner's reflection.
alter table public.project_submissions
  add column completed_tasks text[] not null default '{}' check (cardinality(completed_tasks) <= 50),
  add column reflection text not null default '' check (char_length(reflection) <= 20000);

-- Clients still cannot set a score: only these columns are updatable.
grant update (completed_tasks, reflection) on public.project_submissions to authenticated;

-- Weekly study plan chosen by the learner. Null means "use the default plan".
alter table public.user_preferences
  add column weekly_plan jsonb check (weekly_plan is null or (jsonb_typeof(weekly_plan) = 'array' and jsonb_array_length(weekly_plan) <= 21));

-- Optional short note on a logged study session.
alter table public.study_sessions
  add column note text not null default '' check (char_length(note) <= 500);
