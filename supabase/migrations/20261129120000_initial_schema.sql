-- SEMTECH ACADEMY: initial schema
-- All 20 tables, constraints, indexes, triggers and Row Level Security.
--
-- Security model
--   * Curriculum tables (tracks, modules, lessons, resources, quizzes, questions,
--     projects, simulations, lesson_resources) are readable by anyone when
--     published. Nobody can write them through the API; content is loaded by
--     supabase/seed.sql (SQL editor or CLI), which runs as the database owner.
--   * Personal tables are readable and writable only by their owner
--     (user_id = auth.uid()).
--   * Scores are never written by clients: quiz_attempts has no insert policy
--     (attempts are recorded by a server-side scoring function, Phase 3), and
--     project_submissions.score is excluded from client column grants.
--   * questions.correct_answer and explanations are not selectable by clients.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles and preferences
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'id')),
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'id')),
  weekly_goal_minutes integer not null default 450 check (weekly_goal_minutes between 0 and 10080),
  notification_preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(notification_preferences) = 'object'),
  updated_at timestamptz not null default now()
);

-- Create profile + preferences rows when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  lang text := coalesce(new.raw_user_meta_data ->> 'preferred_language', 'en');
begin
  if lang not in ('en', 'id') then
    lang := 'en';
  end if;

  insert into public.profiles (id, display_name, preferred_language)
  values (new.id, left(new.raw_user_meta_data ->> 'display_name', 80), lang)
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id, preferred_language)
  values (new.id, lang)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Curriculum
-- ---------------------------------------------------------------------------

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  code text not null unique check (code ~ '^T[0-9]{2}$'),
  title_en text not null,
  title_id text not null,
  description_en text not null default '',
  description_id text not null default '',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_en text not null,
  title_id text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index modules_track_id_idx on public.modules (track_id, sort_order);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_en text not null,
  title_id text not null,
  -- Structured lesson body (sections, examples, exercises …) per language.
  content_en jsonb not null default '{}'::jsonb check (jsonb_typeof(content_en) = 'object'),
  content_id jsonb not null default '{}'::jsonb check (jsonb_typeof(content_id) = 'object'),
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  estimated_minutes integer not null check (estimated_minutes between 1 and 600),
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lessons_module_id_idx on public.lessons (module_id, sort_order);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  publisher text not null,
  url text not null unique check (url ~ '^https://'),
  language text not null default 'en' check (language in ('en', 'id', 'zh')),
  topic text,
  resource_type text not null check (resource_type in ('course', 'textbook', 'article', 'video', 'documentation', 'tool', 'reference')),
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  estimated_minutes integer check (estimated_minutes is null or estimated_minutes > 0),
  is_free boolean not null default true,
  verified_at timestamptz,
  description text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lesson_resources (
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  resource_id uuid not null references public.resources (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (lesson_id, resource_id)
);
create index lesson_resources_resource_id_idx on public.lesson_resources (resource_id);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null unique references public.lessons (id) on delete cascade,
  title_en text not null,
  title_id text not null,
  passing_score integer not null default 70 check (passing_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  sort_order integer not null default 0,
  question_en text not null,
  question_id text not null,
  options_en jsonb not null check (jsonb_typeof(options_en) = 'array' and jsonb_array_length(options_en) between 2 and 6),
  options_id jsonb not null check (jsonb_typeof(options_id) = 'array' and jsonb_array_length(options_id) between 2 and 6),
  correct_answer integer not null check (correct_answer >= 0),
  explanation_en text not null,
  explanation_id text not null,
  created_at timestamptz not null default now(),
  check (jsonb_array_length(options_en) = jsonb_array_length(options_id)),
  check (correct_answer < jsonb_array_length(options_en))
);
create index questions_quiz_id_idx on public.questions (quiz_id, sort_order);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  code text not null unique check (code ~ '^P[0-9]{2}$'),
  title_en text not null,
  title_id text not null,
  description_en text not null default '',
  description_id text not null default '',
  requirements jsonb not null default '[]'::jsonb check (jsonb_typeof(requirements) = 'array'),
  evaluation_rubric jsonb not null default '[]'::jsonb check (jsonb_typeof(evaluation_rubric) = 'array'),
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.simulations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_en text not null,
  title_id text not null,
  config jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object'),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Personal data
-- ---------------------------------------------------------------------------

create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  status text not null default 'in_progress' check (status in ('not_started', 'in_progress', 'completed')),
  completion_percent integer not null default 0 check (completion_percent between 0 and 100),
  last_position text check (char_length(last_position) <= 120),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id),
  check ((status = 'completed') = (completed_at is not null)),
  check (status <> 'completed' or completion_percent = 100)
);
create index user_progress_user_updated_idx on public.user_progress (user_id, updated_at desc);
create index user_progress_lesson_id_idx on public.user_progress (lesson_id);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  score integer not null check (score between 0 and 100),
  answers jsonb not null check (jsonb_typeof(answers) = 'array'),
  completed_at timestamptz not null default now()
);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, completed_at desc);
create index quiz_attempts_quiz_id_idx on public.quiz_attempts (quiz_id);

create table public.project_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  submission_content text not null default '' check (char_length(submission_content) <= 100000),
  score integer check (score between 0 and 100),
  status text not null default 'draft' check (status in ('draft', 'submitted', 'reviewed')),
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, project_id)
);
create index project_submissions_project_id_idx on public.project_submissions (project_id);

create table public.simulation_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  simulation_id uuid not null references public.simulations (id) on delete cascade,
  result jsonb not null default '{}'::jsonb check (jsonb_typeof(result) = 'object'),
  created_at timestamptz not null default now()
);
create index simulation_attempts_user_idx on public.simulation_attempts (user_id, created_at desc);
create index simulation_attempts_simulation_id_idx on public.simulation_attempts (simulation_id);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  content text not null default '' check (char_length(content) <= 100000),
  tags text[] not null default '{}' check (cardinality(tags) <= 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_user_updated_idx on public.notes (user_id, updated_at desc);
create index notes_lesson_id_idx on public.notes (lesson_id);

create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  resource_id uuid references public.resources (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (resource_id is not null or lesson_id is not null),
  unique nulls not distinct (user_id, resource_id, lesson_id)
);
create index bookmarks_resource_id_idx on public.bookmarks (resource_id);
create index bookmarks_lesson_id_idx on public.bookmarks (lesson_id);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes between 1 and 1440),
  activity_type text not null check (activity_type in ('theory', 'electrical_mechanical', 'core_subject', 'simulation', 'review', 'deep_study', 'project', 'other')),
  created_at timestamptz not null default now()
);
create index study_sessions_user_started_idx on public.study_sessions (user_id, started_at desc);

create table public.tutor_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default '' check (char_length(title) <= 200),
  context jsonb not null default '{}'::jsonb check (jsonb_typeof(context) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tutor_conversations_user_idx on public.tutor_conversations (user_id, updated_at desc);

create table public.tutor_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.tutor_conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) <= 50000),
  created_at timestamptz not null default now()
);
create index tutor_messages_conversation_idx on public.tutor_messages (conversation_id, created_at);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'user_preferences', 'tracks', 'modules', 'lessons', 'resources',
    'quizzes', 'projects', 'simulations', 'user_progress', 'project_submissions',
    'notes', 'tutor_conversations'
  ]
  loop
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.tracks enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.resources enable row level security;
alter table public.lesson_resources enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.projects enable row level security;
alter table public.simulations enable row level security;
alter table public.user_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.project_submissions enable row level security;
alter table public.simulation_attempts enable row level security;
alter table public.notes enable row level security;
alter table public.bookmarks enable row level security;
alter table public.study_sessions enable row level security;
alter table public.tutor_conversations enable row level security;
alter table public.tutor_messages enable row level security;

-- Public, read-only curriculum (published rows only) ------------------------

create policy "Published tracks are public" on public.tracks
  for select to anon, authenticated using (published);

create policy "Modules of published tracks are public" on public.modules
  for select to anon, authenticated
  using (exists (select 1 from public.tracks t where t.id = track_id and t.published));

create policy "Published lessons are public" on public.lessons
  for select to anon, authenticated using (published);

create policy "Published resources are public" on public.resources
  for select to anon, authenticated using (published);

create policy "Links of published lessons are public" on public.lesson_resources
  for select to anon, authenticated
  using (exists (select 1 from public.lessons l where l.id = lesson_id and l.published));

create policy "Quizzes of published lessons are public" on public.quizzes
  for select to anon, authenticated
  using (exists (select 1 from public.lessons l where l.id = lesson_id and l.published));

create policy "Questions of published quizzes are public" on public.questions
  for select to anon, authenticated
  using (exists (
    select 1 from public.quizzes q join public.lessons l on l.id = q.lesson_id
    where q.id = quiz_id and l.published
  ));

create policy "Published projects are public" on public.projects
  for select to anon, authenticated using (published);

create policy "Published simulations are public" on public.simulations
  for select to anon, authenticated using (published);

-- Answers and explanations stay server-side: clients may read only these columns.
revoke select on public.questions from anon, authenticated;
grant select (id, quiz_id, sort_order, question_en, question_id, options_en, options_id, created_at)
  on public.questions to anon, authenticated;

-- Curriculum is never written through the API.
revoke insert, update, delete on
  public.tracks, public.modules, public.lessons, public.resources, public.lesson_resources,
  public.quizzes, public.questions, public.projects, public.simulations
  from anon, authenticated;

-- Owner-only personal data ---------------------------------------------------

create policy "Own profile: read" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Own profile: update" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Own preferences: read" on public.user_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own preferences: update" on public.user_preferences
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Own progress: read" on public.user_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own progress: insert" on public.user_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own progress: update" on public.user_progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own progress: delete" on public.user_progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Quiz attempts: read own only; no client insert/update/delete (server scoring).
create policy "Own quiz attempts: read" on public.quiz_attempts
  for select to authenticated using ((select auth.uid()) = user_id);
revoke insert, update, delete on public.quiz_attempts from anon, authenticated;

create policy "Own submissions: read" on public.project_submissions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own submissions: insert" on public.project_submissions
  for insert to authenticated with check ((select auth.uid()) = user_id and score is null);
create policy "Own submissions: update" on public.project_submissions
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own submissions: delete" on public.project_submissions
  for delete to authenticated using ((select auth.uid()) = user_id);
-- Clients can never set or change a score.
revoke update on public.project_submissions from anon, authenticated;
grant update (submission_content, status, submitted_at) on public.project_submissions to authenticated;

create policy "Own simulation attempts: read" on public.simulation_attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own simulation attempts: insert" on public.simulation_attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own simulation attempts: delete" on public.simulation_attempts
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Own notes: read" on public.notes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own notes: insert" on public.notes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own notes: update" on public.notes
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own notes: delete" on public.notes
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Own bookmarks: read" on public.bookmarks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own bookmarks: insert" on public.bookmarks
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own bookmarks: delete" on public.bookmarks
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Own study sessions: read" on public.study_sessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own study sessions: insert" on public.study_sessions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own study sessions: update" on public.study_sessions
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own study sessions: delete" on public.study_sessions
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Own conversations: read" on public.tutor_conversations
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own conversations: insert" on public.tutor_conversations
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own conversations: update" on public.tutor_conversations
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own conversations: delete" on public.tutor_conversations
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Messages in own conversations: read" on public.tutor_messages
  for select to authenticated
  using (exists (select 1 from public.tutor_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));
create policy "Messages in own conversations: insert" on public.tutor_messages
  for insert to authenticated
  with check (exists (select 1 from public.tutor_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));
create policy "Messages in own conversations: delete" on public.tutor_messages
  for delete to authenticated
  using (exists (select 1 from public.tutor_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));

-- Anonymous visitors get no access to personal tables at all.
revoke all on
  public.profiles, public.user_preferences, public.user_progress, public.quiz_attempts,
  public.project_submissions, public.simulation_attempts, public.notes, public.bookmarks,
  public.study_sessions, public.tutor_conversations, public.tutor_messages
  from anon;
