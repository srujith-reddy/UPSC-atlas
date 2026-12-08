-- UPSCAtlas accounts on Supabase.
-- Run this once in your Supabase project: Dashboard → SQL Editor → New query → paste → Run.
-- Sign-up, passwords and email verification are handled by Supabase Auth; these tables hold saved progress.
-- Row level security lets each signed-in user read and change only their own rows.

-- PYQ practice: one saved answer per question
create table if not exists public.practice (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  question_id text not null check (
    question_id ~ '^((csat-)?[0-9]{4}-[A-D]|cds-(gs|csat)-[0-9]{4}-[12]|nda-gs-[0-9]{4}-[12]|(capf|cisf)-(gs|csat)-[0-9]{4})-[0-9]{3}$'
  ),
  answer text not null check (answer in ('a', 'b', 'c', 'd')),
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- completed timed tests (a summary of each)
create table if not exists public.tests (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  id uuid not null,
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
