-- UPSCAtlas accounts on Supabase.
-- Run this in your Supabase project: Dashboard → SQL Editor → New query → paste → Run.
-- It is safe to run again: it creates what is missing and brings existing tables up to date.
-- Sign-up, passwords and email verification are handled by Supabase Auth; these tables hold saved progress.
-- Row level security lets each signed-in user read and change only their own rows.

-- PYQ practice: one saved answer per question
create table if not exists public.practice (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  question_id text not null,
  answer text not null check (answer in ('a', 'b', 'c', 'd', 'e')),
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
-- Some state exams have a fifth answer choice.
alter table public.practice drop constraint if exists practice_answer_check;
alter table public.practice add constraint practice_answer_check
  check (answer in ('a', 'b', 'c', 'd', 'e'));
-- any question id of the banks (2011-A-001, 2010-archive-001, cds-gs-2018-1-cav-001, …)
alter table public.practice drop constraint if exists practice_question_id_check;
alter table public.practice add constraint practice_question_id_check
  check (question_id ~ '^[A-Za-z0-9][A-Za-z0-9_-]{2,127}$');

-- completed timed tests (a summary of each)
create table if not exists public.tests (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  id text not null,
  paper text not null check (paper in ('gs', 'csat')),
  total integer not null check (total between 1 and 3000),
  attempted integer not null check (attempted between 0 and 3000),
  correct integer not null check (correct between 0 and 3000),
  incorrect integer not null check (incorrect between 0 and 3000),
  elapsed integer check (elapsed is null or elapsed >= 0),
  completed_at timestamptz not null default now(),
  primary key (user_id, id),
  check (attempted <= total and correct + incorrect <= attempted),
  check (elapsed is null or elapsed <= total * 90)
);
-- the app's attempt ids are 36 hex characters, not UUIDs
alter table public.tests alter column id type text using id::text;
alter table public.tests drop constraint if exists tests_id_check;
alter table public.tests add constraint tests_id_check check (id ~ '^[0-9a-f-]{36}$');

alter table public.practice enable row level security;
alter table public.tests enable row level security;

-- newer Supabase projects do not grant table access to the API roles automatically:
-- signed-in users get exactly what the policies below need; guests (anon) get nothing
grant select, insert, update, delete on public.practice to authenticated;
grant select, insert on public.tests to authenticated;
revoke all on public.practice, public.tests from anon;

drop policy if exists "own practice: read" on public.practice;
drop policy if exists "own practice: add" on public.practice;
drop policy if exists "own practice: change" on public.practice;
drop policy if exists "own practice: remove" on public.practice;
create policy "own practice: read" on public.practice for select to authenticated using ((select auth.uid()) = user_id);
create policy "own practice: add" on public.practice for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own practice: change" on public.practice for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own practice: remove" on public.practice for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "own tests: read" on public.tests;
drop policy if exists "own tests: add" on public.tests;
create policy "own tests: read" on public.tests for select to authenticated using ((select auth.uid()) = user_id);
create policy "own tests: add" on public.tests for insert to authenticated with check ((select auth.uid()) = user_id);

-- a list of accounts for the project owner (Dashboard → SQL Editor: select * from public.accounts_overview;)
-- not reachable from the app: only the dashboard / service role can read it
create or replace view public.accounts_overview with (security_invoker = true) as
  select u.email, u.raw_user_meta_data ->> 'name' as name,
    u.raw_user_meta_data ->> 'upscAttempts' as upsc_attempts,
    u.raw_user_meta_data ->> 'optionalSubject' as optional_subject,
    u.email_confirmed_at as verified_at, u.created_at
  from auth.users u order by u.email;
revoke all on public.accounts_overview from anon, authenticated;

-- messages visitors send from the bar at the bottom of the site. Anyone can send one; nobody can
-- read them through the app. Read them in the dashboard (Table Editor → messages), or with
-- select created_at, name, email, message, page from public.messages order by created_at desc;
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  name text check (char_length(name) <= 100),
  email text check (char_length(email) <= 254),
  message text not null check (char_length(btrim(message)) between 1 and 2000),
  page text check (char_length(page) <= 200)
);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant insert on public.messages to anon, authenticated;
drop policy if exists "anyone: send a message" on public.messages;
create policy "anyone: send a message" on public.messages for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
