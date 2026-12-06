-- AÖF ROTA — initial schema (cloud sync target).
-- The app is local-first today; these tables mirror the on-device store so a later sync phase
-- can push/pull per user. Every table is owned by one auth user and locked down with RLS:
-- `anon` gets nothing, `authenticated` sees and writes only its own rows.


-- Profiles -----------------------------------------------------------------------------------
-- Study preferences only. By product decision the app collects no personal data (no name, birth
-- date or school number); the auth email is the only identifier and lives in auth.users.
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  exam_label text not null default '' check (char_length(exam_label) <= 40),
  exam_date date,
  daily_goal_minutes int not null default 60 check (daily_goal_minutes between 15 and 480),
  theme_mode text not null default 'dark' check (theme_mode in ('system', 'dark', 'light')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Courses & units ----------------------------------------------------------------------------
create table public.courses (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  code text not null check (char_length(code) between 2 and 16),
  name text not null check (char_length(name) between 2 and 80),
  accent text not null default 'indigo' check (accent in ('indigo', 'teal', 'amber', 'rose', 'sky', 'lime')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index courses_user_idx on public.courses (user_id);

create table public.units (
  id text primary key,
  course_id text not null references public.courses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  position int not null check (position >= 1),
  title text not null check (char_length(title) between 1 and 120),
  summary text not null default '',
  key_points text[] not null default '{}',
  is_demo boolean not null default false,
  unique (course_id, position)
);
create index units_user_idx on public.units (user_id);

create table public.unit_progress (
  unit_id text primary key references public.units (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  completed_at timestamptz not null default now()
);
create index unit_progress_user_idx on public.unit_progress (user_id);

-- Notes & materials --------------------------------------------------------------------------
create table public.notes (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null references public.courses (id) on delete cascade,
  unit_id text references public.units (id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_user_idx on public.notes (user_id);

create table public.materials (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null references public.courses (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 80),
  url text not null check (url ~* '^https?://'),
  kind text not null default 'link' check (kind in ('link', 'pdf', 'video')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index materials_user_idx on public.materials (user_id);

-- Question bank (shared, read-only for users) --------------------------------------------------
-- Curated content managed by the service role. `is_demo` must stay true for anything that is not
-- verified material; the app labels those questions as demo.
create table public.questions (
  id text primary key,
  course_key text not null,
  unit_key text not null,
  question text not null,
  options text[] not null check (array_length(options, 1) between 2 and 6),
  correct_answer int not null check (correct_answer >= 0),
  explanation text not null default '',
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  is_demo boolean not null default true,
  check (correct_answer < array_length(options, 1))
);
create index questions_unit_idx on public.questions (unit_key);

-- Flashcards (Leitner) -----------------------------------------------------------------------
create table public.flashcards (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null references public.courses (id) on delete cascade,
  unit_id text references public.units (id) on delete set null,
  front text not null check (char_length(front) between 1 and 200),
  back text not null check (char_length(back) between 1 and 500),
  box smallint not null default 1 check (box between 1 and 5),
  next_review_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  review_count int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index flashcards_due_idx on public.flashcards (user_id, next_review_at);

-- Exam attempts ------------------------------------------------------------------------------
create table public.exam_attempts (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  mode text not null check (mode in ('unit', 'course', 'mixed', 'ai')),
  course_id text,
  unit_id text,
  questions jsonb not null,
  answers jsonb not null,
  correct int not null,
  wrong int not null,
  empty int not null,
  score_pct int not null check (score_pct between 0 and 100),
  duration_sec int not null,
  time_limit_sec int not null,
  timed_out boolean not null default false,
  started_at timestamptz not null,
  finished_at timestamptz not null
);
create index exam_attempts_user_idx on public.exam_attempts (user_id, finished_at desc);

-- Study plan, tasks, sessions ----------------------------------------------------------------
create table public.study_plans (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  exam_date date not null,
  course_ids text[] not null,
  daily_minutes int not null check (daily_minutes between 15 and 480),
  goal text not null default '' check (char_length(goal) <= 120),
  overloaded boolean not null default false,
  created_at timestamptz not null default now()
);
-- One active plan per user; a new plan replaces the old one.
create unique index study_plans_one_per_user on public.study_plans (user_id);

create table public.study_tasks (
  id text primary key,
  plan_id text not null references public.study_plans (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  type text not null check (type in ('read', 'unitTest', 'flashcards', 'mockExam', 'review')),
  course_id text not null,
  unit_id text,
  minutes int not null check (minutes > 0),
  done boolean not null default false,
  done_at timestamptz
);
create index study_tasks_user_date_idx on public.study_tasks (user_id, date);

create table public.study_sessions (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  minutes int not null check (minutes > 0),
  source text not null check (source in ('task', 'exam', 'flashcards', 'unit')),
  course_id text,
  task_id text,
  at timestamptz not null default now()
);
create index study_sessions_user_date_idx on public.study_sessions (user_id, date);

-- AI usage log (written only by the ai-tutor Edge Function with the service role) ----------------
create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  model text not null,
  ok boolean not null,
  created_at timestamptz not null default now()
);
create index ai_usage_user_day_idx on public.ai_usage (user_id, created_at);

-- RLS ----------------------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'courses', 'units', 'unit_progress', 'notes', 'materials', 'flashcards',
    'exam_attempts', 'study_plans', 'study_tasks', 'study_sessions'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      t || '_own_rows', t
    );
  end loop;
end $$;

alter table public.questions enable row level security;
revoke all on public.questions from anon;
grant select on public.questions to authenticated;
create policy questions_read on public.questions for select to authenticated using (true);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

-- Keep updated_at honest.
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger notes_touch before update on public.notes
  for each row execute function public.touch_updated_at();
