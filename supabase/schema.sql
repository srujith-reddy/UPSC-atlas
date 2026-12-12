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

-- ------------------------------------------------------------------ activity and leaderboards
-- Active Recall: one row per question a user has opened (counted once)
create table if not exists public.recall_seen (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  question_id text not null check (char_length(question_id) between 1 and 160),
  seen_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
-- Practice (map games, Polity Recall): one row per finished round
create table if not exists public.practice_rounds (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  game text not null check (char_length(game) between 1 and 120),
  correct integer not null check (correct between 0 and 1000),
  total integer not null check (total between 1 and 1000),
  points integer not null check (points >= 0 and points <= total * 100),
  completed_at timestamptz not null default now(),
  check (correct <= total)
);
create index if not exists practice_rounds_user_idx on public.practice_rounds (user_id);

alter table public.recall_seen enable row level security;
alter table public.practice_rounds enable row level security;
grant select, insert on public.recall_seen, public.practice_rounds to authenticated;
revoke all on public.recall_seen, public.practice_rounds from anon;

drop policy if exists "own recall: read" on public.recall_seen;
drop policy if exists "own recall: add" on public.recall_seen;
create policy "own recall: read" on public.recall_seen for select to authenticated using ((select auth.uid()) = user_id);
create policy "own recall: add" on public.recall_seen for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "own rounds: read" on public.practice_rounds;
drop policy if exists "own rounds: add" on public.practice_rounds;
create policy "own rounds: read" on public.practice_rounds for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rounds: add" on public.practice_rounds for insert to authenticated with check ((select auth.uid()) = user_id);

-- The signed-in user's own totals
create or replace function public.my_activity()
returns table (pyq bigint, recall bigint, rounds bigint, points bigint, correct bigint, answered bigint)
language sql stable security invoker set search_path = ''
as $$
  select
    (select count(*) from public.practice p where p.user_id = (select auth.uid())),
    (select count(*) from public.recall_seen r where r.user_id = (select auth.uid())),
    (select count(*) from public.practice_rounds g where g.user_id = (select auth.uid())),
    (select coalesce(sum(g.points), 0) from public.practice_rounds g where g.user_id = (select auth.uid())),
    (select coalesce(sum(g.correct), 0) from public.practice_rounds g where g.user_id = (select auth.uid())),
    (select coalesce(sum(g.total), 0) from public.practice_rounds g where g.user_id = (select auth.uid()));
$$;

-- Leaderboards for signed-in users: 'pyq' (PYQs answered), 'recall' (Active Recall questions viewed),
-- 'practice' (Practice points). Shows the top 20 and the caller's own row, with a short name only
-- (first name and initial). Users who choose "hide me" (user metadata leaderboard = 'hidden') are left out.
create or replace function public.leaderboard(board text)
returns table (rank bigint, name text, value bigint, is_me boolean)
language sql stable security definer set search_path = ''
as $$
  with totals as (
    select p.user_id, count(*)::bigint as value from public.practice p where board = 'pyq' group by p.user_id
    union all
    select r.user_id, count(*)::bigint from public.recall_seen r where board = 'recall' group by r.user_id
    union all
    select g.user_id, sum(g.points)::bigint from public.practice_rounds g where board = 'practice' group by g.user_id
  ), ranked as (
    select t.user_id, t.value, rank() over (order by t.value desc) as rank,
      nullif(btrim(u.raw_user_meta_data ->> 'name'), '') as full_name
    from totals t join auth.users u on u.id = t.user_id
    where t.value > 0 and coalesce(u.raw_user_meta_data ->> 'leaderboard', '') <> 'hidden'
  )
  select r.rank,
    coalesce(split_part(r.full_name, ' ', 1)
      || case when split_part(r.full_name, ' ', 2) <> '' then ' ' || left(split_part(r.full_name, ' ', 2), 1) || '.' else '' end, 'Aspirant'),
    r.value, r.user_id = (select auth.uid())
  from ranked r
  where r.rank <= 20 or r.user_id = (select auth.uid())
  order by r.rank
  limit 21;
$$;
revoke all on function public.leaderboard(text), public.my_activity() from public, anon;
grant execute on function public.leaderboard(text), public.my_activity() to authenticated;

-- Prelims planner (/prelims/planner). planner_nodes is the user_progress store: one row per syllabus subtopic
-- the user has touched (status, revision dates, confidence, notes, links, current affairs, test scores) as the
-- app's record. planner_settings holds the exam date, daily targets and timed-test answers. The app keeps the same
-- data in the browser and merges by updated time, so it works signed out and syncs once signed in.
create table if not exists public.planner_nodes (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  node_id text not null check (node_id ~ '^[a-z0-9][a-z0-9/_-]{1,159}$'),
  record jsonb not null check (jsonb_typeof(record) = 'object' and pg_column_size(record) <= 65536),
  updated_at timestamptz not null default now(),
  primary key (user_id, node_id)
);
create table if not exists public.planner_settings (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 1048576),
  updated_at timestamptz not null default now()
);

alter table public.planner_nodes enable row level security;
alter table public.planner_settings enable row level security;
grant select, insert, update, delete on public.planner_nodes, public.planner_settings to authenticated;
revoke all on public.planner_nodes, public.planner_settings from anon;

drop policy if exists "own planner nodes: read" on public.planner_nodes;
drop policy if exists "own planner nodes: add" on public.planner_nodes;
drop policy if exists "own planner nodes: change" on public.planner_nodes;
drop policy if exists "own planner nodes: remove" on public.planner_nodes;
create policy "own planner nodes: read" on public.planner_nodes for select to authenticated using ((select auth.uid()) = user_id);
create policy "own planner nodes: add" on public.planner_nodes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own planner nodes: change" on public.planner_nodes for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own planner nodes: remove" on public.planner_nodes for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "own planner settings: read" on public.planner_settings;
drop policy if exists "own planner settings: add" on public.planner_settings;
drop policy if exists "own planner settings: change" on public.planner_settings;
drop policy if exists "own planner settings: remove" on public.planner_settings;
create policy "own planner settings: read" on public.planner_settings for select to authenticated using ((select auth.uid()) = user_id);
create policy "own planner settings: add" on public.planner_settings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own planner settings: change" on public.planner_settings for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own planner settings: remove" on public.planner_settings for delete to authenticated using ((select auth.uid()) = user_id);

-- Notes (/notes) and bookmarks. notes_pages holds one row per page the user wrote (title, place in the page tree,
-- blocks); bookmarks one row per PYQ or Active Recall question the user bookmarked. A deleted page or removed
-- bookmark stays as a small { "del": true } record, so the deletion reaches the user's other devices. The app keeps
-- the same data in the browser and merges by updated time, so it works signed out and syncs once signed in.
create table if not exists public.notes_pages (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  page_id text not null check (page_id ~ '^[a-z0-9]{3,40}$'),
  record jsonb not null check (jsonb_typeof(record) = 'object' and pg_column_size(record) <= 524288),
  updated_at timestamptz not null default now(),
  primary key (user_id, page_id)
);
create table if not exists public.bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  item_id text not null check (item_id ~ '^(pyq|recall):[A-Za-z0-9/_.-]{1,200}$'),
  record jsonb not null check (jsonb_typeof(record) = 'object' and pg_column_size(record) <= 8192),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

alter table public.notes_pages enable row level security;
alter table public.bookmarks enable row level security;
grant select, insert, update, delete on public.notes_pages, public.bookmarks to authenticated;
revoke all on public.notes_pages, public.bookmarks from anon;

drop policy if exists "own notes: read" on public.notes_pages;
drop policy if exists "own notes: add" on public.notes_pages;
drop policy if exists "own notes: change" on public.notes_pages;
drop policy if exists "own notes: remove" on public.notes_pages;
create policy "own notes: read" on public.notes_pages for select to authenticated using ((select auth.uid()) = user_id);
create policy "own notes: add" on public.notes_pages for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own notes: change" on public.notes_pages for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own notes: remove" on public.notes_pages for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "own bookmarks: read" on public.bookmarks;
drop policy if exists "own bookmarks: add" on public.bookmarks;
drop policy if exists "own bookmarks: change" on public.bookmarks;
drop policy if exists "own bookmarks: remove" on public.bookmarks;
create policy "own bookmarks: read" on public.bookmarks for select to authenticated using ((select auth.uid()) = user_id);
create policy "own bookmarks: add" on public.bookmarks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own bookmarks: change" on public.bookmarks for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own bookmarks: remove" on public.bookmarks for delete to authenticated using ((select auth.uid()) = user_id);

-- Events a user adds to the Modern History timeline (/essentials/modern-history): one row per event, record =
-- { y: year, col: timeline row id or 'mine' (Personal), t: the event text, u }. A deleted event stays as a small
-- { "del": true } record so the deletion reaches the user's other devices (src/history/userEvents.js).
create table if not exists public.timeline_events (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  event_id text not null check (event_id ~ '^u[a-z0-9]{6,40}$'),
  record jsonb not null check (jsonb_typeof(record) = 'object' and pg_column_size(record) <= 4096),
  updated_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

alter table public.timeline_events enable row level security;
grant select, insert, update, delete on public.timeline_events to authenticated;
revoke all on public.timeline_events from anon;

drop policy if exists "own timeline events: read" on public.timeline_events;
drop policy if exists "own timeline events: add" on public.timeline_events;
drop policy if exists "own timeline events: change" on public.timeline_events;
drop policy if exists "own timeline events: remove" on public.timeline_events;
create policy "own timeline events: read" on public.timeline_events for select to authenticated using ((select auth.uid()) = user_id);
create policy "own timeline events: add" on public.timeline_events for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own timeline events: change" on public.timeline_events for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own timeline events: remove" on public.timeline_events for delete to authenticated using ((select auth.uid()) = user_id);
