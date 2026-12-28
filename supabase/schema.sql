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
    (select count(*) from public.practice p where p.user_id = (select auth.uid()))
      + (select coalesce(sum(t.attempted), 0)::bigint from public.tests t where t.user_id = (select auth.uid())),
    (select count(*) from public.recall_seen r where r.user_id = (select auth.uid())),
    (select count(*) from public.practice_rounds g where g.user_id = (select auth.uid())),
    (select coalesce(sum(g.points), 0) from public.practice_rounds g where g.user_id = (select auth.uid())),
    (select coalesce(sum(g.correct), 0) from public.practice_rounds g where g.user_id = (select auth.uid())),
    (select coalesce(sum(g.total), 0) from public.practice_rounds g where g.user_id = (select auth.uid()));
$$;

-- Leaderboards for signed-in users: 'pyq' (PYQs answered in practice plus questions attempted in timed tests), 'recall' (Active Recall questions viewed),
-- 'practice' (Practice points). Shows the top 20 and the caller's own row, with a short name only
-- (first name and initial). Users who choose "hide me" (user metadata leaderboard = 'hidden') are left out.
create or replace function public.leaderboard(board text)
returns table (rank bigint, name text, value bigint, is_me boolean)
language sql stable security definer set search_path = ''
as $$
  with totals as (
    select q.user_id, sum(q.n)::bigint as value from (
      select p.user_id, count(*)::bigint as n from public.practice p where board = 'pyq' group by p.user_id
      union all
      select t.user_id, sum(t.attempted)::bigint from public.tests t where board = 'pyq' group by t.user_id
    ) q group by q.user_id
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

-- Study groups (/groups). Students make private groups, invite friends with a code, see each other's progress
-- and share updates and resources. Everything is private to the group's members: row level security lets only
-- members read a group, its member list and its posts, and every change to membership goes through the
-- functions below, which check who is asking. Joining a group shares your progress totals with its members.
-- The site admin sees group and member names only (the site says so before a group is made). In the SQL Editor:
--   select g.name as group_name, count(m.user_id) as members,
--     string_agg(coalesce(nullif(btrim(u.raw_user_meta_data ->> 'name'), ''), 'No name')
--       || case when m.role = 'owner' then ' (owner)' else '' end, ', ' order by m.role desc, m.joined_at) as member_names
--   from public.study_groups g
--   left join public.group_members m on m.group_id = g.id
--   left join auth.users u on u.id = m.user_id
--   group by g.id, g.name, g.created_at order by g.created_at desc;
create table if not exists public.study_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  about text not null default '' check (char_length(about) <= 300),
  invite_code text not null unique check (invite_code ~ '^[A-Z0-9]{8}$'),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  group_id uuid not null references public.study_groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index if not exists group_members_user_idx on public.group_members (user_id);
create table if not exists public.group_posts (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.study_groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  kind text not null check (kind in ('update', 'link', 'note')),
  subject text check (subject is null or char_length(subject) between 1 and 40),
  title text check (title is null or char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 2000),
  url text check (url is null or (char_length(url) <= 500 and url ~* '^https?://[^\s]+$')),
  created_at timestamptz not null default now(),
  check (kind <> 'link' or url is not null),
  check (kind = 'link' or char_length(btrim(body)) > 0)
);
create index if not exists group_posts_group_idx on public.group_posts (group_id, id desc);

alter table public.study_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_posts enable row level security;
revoke all on public.study_groups, public.group_members, public.group_posts from anon, authenticated;
grant select on public.study_groups, public.group_members to authenticated;
grant select, insert, delete on public.group_posts to authenticated;

-- membership checks used by the policies (security definer, so the policies do not recurse into themselves)
create or replace function public.is_group_member(gid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.group_members m where m.group_id = gid and m.user_id = (select auth.uid())) $$;
create or replace function public.is_group_owner(gid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.group_members m where m.group_id = gid and m.user_id = (select auth.uid()) and m.role = 'owner') $$;

drop policy if exists "members: read group" on public.study_groups;
create policy "members: read group" on public.study_groups for select to authenticated using (public.is_group_member(id));
drop policy if exists "members: read members" on public.group_members;
create policy "members: read members" on public.group_members for select to authenticated using (public.is_group_member(group_id));
drop policy if exists "members: read posts" on public.group_posts;
drop policy if exists "members: post" on public.group_posts;
drop policy if exists "author or owner: remove post" on public.group_posts;
create policy "members: read posts" on public.group_posts for select to authenticated using (public.is_group_member(group_id));
create policy "members: post" on public.group_posts for insert to authenticated
  with check ((select auth.uid()) = user_id and public.is_group_member(group_id));
create policy "author or owner: remove post" on public.group_posts for delete to authenticated
  using ((select auth.uid()) = user_id or public.is_group_owner(group_id));

-- no more than 50 posts a day from one person in one group
create or replace function public.group_posts_limit()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.group_posts p where p.group_id = new.group_id and p.user_id = new.user_id
      and p.created_at > now() - interval '1 day') >= 50 then
    raise exception 'GROUP_POST_LIMIT' using hint = 'You can post up to 50 times a day in a group.';
  end if;
  return new;
end $$;
drop trigger if exists group_posts_limit on public.group_posts;
create trigger group_posts_limit before insert on public.group_posts for each row execute function public.group_posts_limit();

-- an 8-character invite code (letters and digits) not used by another group
create or replace function public.new_invite_code()
returns text language plpgsql volatile security definer set search_path = ''
as $$
declare c text;
begin
  loop
    c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when not exists (select 1 from public.study_groups g where g.invite_code = c);
  end loop;
  return c;
end $$;

-- short display name, as on the leaderboards: first name and initial
create or replace function public.short_name(uid uuid)
returns text language sql stable security definer set search_path = ''
as $$
  select coalesce(split_part(n, ' ', 1) || case when split_part(n, ' ', 2) <> '' then ' ' || left(split_part(n, ' ', 2), 1) || '.' else '' end, 'Aspirant')
  from (select nullif(btrim(u.raw_user_meta_data ->> 'name'), '') as n from auth.users u where u.id = uid) x
$$;

-- the caller's groups
create or replace function public.my_groups()
returns table (id uuid, name text, about text, invite_code text, role text, members bigint, joined_at timestamptz, last_post timestamptz)
language sql stable security definer set search_path = ''
as $$
  select g.id, g.name, g.about, g.invite_code, m.role,
    (select count(*) from public.group_members x where x.group_id = g.id),
    m.joined_at,
    (select max(p.created_at) from public.group_posts p where p.group_id = g.id)
  from public.group_members m join public.study_groups g on g.id = m.group_id
  where m.user_id = (select auth.uid())
  order by m.joined_at desc;
$$;

create or replace function public.create_group(p_name text, p_about text default '')
returns uuid language plpgsql volatile security definer set search_path = ''
as $$
declare uid uuid := (select auth.uid()); gid uuid;
begin
  if uid is null then raise exception 'NOT_SIGNED_IN'; end if;
  if (select count(*) from public.group_members m where m.user_id = uid) >= 10 then raise exception 'GROUP_LIMIT'; end if;
  insert into public.study_groups (name, about, invite_code, created_by)
    values (btrim(p_name), btrim(coalesce(p_about, '')), public.new_invite_code(), uid) returning id into gid;
  insert into public.group_members (group_id, user_id, role) values (gid, uid, 'owner');
  return gid;
end $$;

-- what an invite code opens, before joining: the group's name and size (the code is the secret)
create or replace function public.group_preview(p_code text)
returns table (id uuid, name text, about text, members bigint, is_member boolean)
language sql stable security definer set search_path = ''
as $$
  select g.id, g.name, g.about, (select count(*) from public.group_members x where x.group_id = g.id),
    exists (select 1 from public.group_members x where x.group_id = g.id and x.user_id = (select auth.uid()))
  from public.study_groups g where g.invite_code = upper(btrim(p_code)) and (select auth.uid()) is not null;
$$;

create or replace function public.join_group(p_code text)
returns uuid language plpgsql volatile security definer set search_path = ''
as $$
declare uid uuid := (select auth.uid()); gid uuid;
begin
  if uid is null then raise exception 'NOT_SIGNED_IN'; end if;
  select g.id into gid from public.study_groups g where g.invite_code = upper(btrim(p_code));
  if gid is null then raise exception 'BAD_CODE'; end if;
  if exists (select 1 from public.group_members m where m.group_id = gid and m.user_id = uid) then return gid; end if;
  if (select count(*) from public.group_members m where m.user_id = uid) >= 10 then raise exception 'GROUP_LIMIT'; end if;
  if (select count(*) from public.group_members m where m.group_id = gid) >= 50 then raise exception 'GROUP_FULL'; end if;
  insert into public.group_members (group_id, user_id) values (gid, uid);
  return gid;
end $$;

-- leave a group; an owner who leaves hands the group to the longest-standing member, and the last one out deletes it
create or replace function public.leave_group(gid uuid)
returns void language plpgsql volatile security definer set search_path = ''
as $$
declare uid uuid := (select auth.uid()); was_owner boolean; heir uuid;
begin
  delete from public.group_members m where m.group_id = gid and m.user_id = uid returning m.role = 'owner' into was_owner;
  if was_owner is null then return; end if;
  if not exists (select 1 from public.group_members m where m.group_id = gid) then
    delete from public.study_groups g where g.id = gid;
  elsif was_owner and not exists (select 1 from public.group_members m where m.group_id = gid and m.role = 'owner') then
    select m.user_id into heir from public.group_members m where m.group_id = gid order by m.joined_at, m.user_id limit 1;
    update public.group_members m set role = 'owner' where m.group_id = gid and m.user_id = heir;
  end if;
end $$;

create or replace function public.remove_member(gid uuid, member uuid)
returns void language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_group_owner(gid) then raise exception 'NOT_OWNER'; end if;
  if member = (select auth.uid()) then raise exception 'USE_LEAVE'; end if;
  delete from public.group_members m where m.group_id = gid and m.user_id = member;
end $$;

create or replace function public.update_group(gid uuid, p_name text, p_about text)
returns void language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_group_owner(gid) then raise exception 'NOT_OWNER'; end if;
  update public.study_groups g set name = btrim(p_name), about = btrim(coalesce(p_about, '')) where g.id = gid;
end $$;

create or replace function public.reset_invite(gid uuid)
returns text language plpgsql volatile security definer set search_path = ''
as $$
declare c text;
begin
  if not public.is_group_owner(gid) then raise exception 'NOT_OWNER'; end if;
  c := public.new_invite_code();
  update public.study_groups g set invite_code = c where g.id = gid;
  return c;
end $$;

create or replace function public.delete_group(gid uuid)
returns void language plpgsql volatile security definer set search_path = ''
as $$
begin
  if not public.is_group_owner(gid) then raise exception 'NOT_OWNER'; end if;
  delete from public.study_groups g where g.id = gid;
end $$;

-- every member's progress, for members only. p_days: only activity in the last p_days days (null = all time).
-- pyq: PYQs answered · tests, test_correct, test_attempted: timed tests · rounds, points, correct, answered:
-- Practice games · recall: Active Recall questions seen · read, revised: planner subtopics read / revised at least once
create or replace function public.group_progress(gid uuid, p_days integer default null)
returns table (user_id uuid, name text, role text, joined_at timestamptz, is_me boolean,
  pyq bigint, tests bigint, test_correct bigint, test_attempted bigint, rounds bigint, points bigint,
  correct bigint, answered bigint, recall bigint, read bigint, revised bigint, last_active timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
declare since timestamptz := case when p_days is null then '-infinity'::timestamptz else now() - make_interval(days => greatest(p_days, 1)) end;
begin
  if not public.is_group_member(gid) then raise exception 'NOT_MEMBER'; end if;
  return query
  select m.user_id, public.short_name(m.user_id), m.role, m.joined_at, m.user_id = (select auth.uid()),
    (select count(*) from public.practice p where p.user_id = m.user_id and p.updated_at >= since),
    t.n, t.c, t.a,
    r.n, r.pts, r.c, r.tot,
    (select count(*) from public.recall_seen s where s.user_id = m.user_id and s.seen_at >= since),
    pl.rd, pl.rv,
    greatest(
      (select max(p.updated_at) from public.practice p where p.user_id = m.user_id),
      (select max(x.completed_at) from public.tests x where x.user_id = m.user_id),
      (select max(g.completed_at) from public.practice_rounds g where g.user_id = m.user_id),
      (select max(s.seen_at) from public.recall_seen s where s.user_id = m.user_id),
      (select max(n.updated_at) from public.planner_nodes n where n.user_id = m.user_id))
  from public.group_members m
  cross join lateral (select count(*) as n, coalesce(sum(x.correct), 0)::bigint as c, coalesce(sum(x.attempted), 0)::bigint as a
    from public.tests x where x.user_id = m.user_id and x.completed_at >= since) t
  cross join lateral (select count(*) as n, coalesce(sum(g.points), 0)::bigint as pts, coalesce(sum(g.correct), 0)::bigint as c, coalesce(sum(g.total), 0)::bigint as tot
    from public.practice_rounds g where g.user_id = m.user_id and g.completed_at >= since) r
  cross join lateral (select
      count(*) filter (where jsonb_typeof(n.record -> 's') = 'number' and (n.record ->> 's')::numeric >= 1) as rd,
      count(*) filter (where jsonb_typeof(n.record -> 's') = 'number' and (n.record ->> 's')::numeric >= 3) as rv
    from public.planner_nodes n where n.user_id = m.user_id and n.updated_at >= since) pl
  where m.group_id = gid
  order by m.joined_at;
end $$;

revoke all on function public.is_group_member(uuid), public.is_group_owner(uuid), public.group_posts_limit(), public.new_invite_code(),
  public.short_name(uuid), public.my_groups(), public.create_group(text, text), public.group_preview(text), public.join_group(text),
  public.leave_group(uuid), public.remove_member(uuid, uuid), public.update_group(uuid, text, text), public.reset_invite(uuid),
  public.delete_group(uuid), public.group_progress(uuid, integer) from public, anon;
grant execute on function public.is_group_member(uuid), public.is_group_owner(uuid), public.my_groups(), public.create_group(text, text),
  public.group_preview(text), public.join_group(text), public.leave_group(uuid), public.remove_member(uuid, uuid),
  public.update_group(uuid, text, text), public.reset_invite(uuid), public.delete_group(uuid), public.group_progress(uuid, integer) to authenticated;

-- Daily 10 (/prelims/daily): one day's scores, best first. A set is saved as a practice round named daily:<date>, and
-- only the first one of the day counts. Without a group: the top 20 and the caller, leaving out people hidden from
-- the leaderboards. With a group: its members only, and only for a member.
create or replace function public.daily_board(p_day date, gid uuid default null)
returns table (rank bigint, name text, correct integer, is_me boolean, players bigint)
language sql stable security definer set search_path = ''
as $$
  with firsts as (
    select distinct on (r.user_id) r.user_id, r.correct, r.completed_at
    from public.practice_rounds r
    where r.game = 'daily:' || to_char(p_day, 'YYYY-MM-DD') and r.total = 10
    order by r.user_id, r.completed_at, r.id
  ), ranked as (
    select f.*, rank() over (order by f.correct desc) as rank, count(*) over () as players
    from firsts f join auth.users u on u.id = f.user_id
    where case when gid is null then coalesce(u.raw_user_meta_data ->> 'leaderboard', '') <> 'hidden'
      else exists (select 1 from public.group_members me where me.group_id = gid and me.user_id = (select auth.uid()))
        and exists (select 1 from public.group_members m where m.group_id = gid and m.user_id = f.user_id) end
  ), listed as (
    select k.*, row_number() over (order by k.rank, k.completed_at) as place from ranked k
  )
  select l.rank, public.short_name(l.user_id), l.correct, l.user_id = (select auth.uid()), l.players
  from listed l
  where gid is not null or l.place <= 20 or l.user_id = (select auth.uid())
  order by l.place;
$$;
revoke all on function public.daily_board(date, uuid) from public, anon;
grant execute on function public.daily_board(date, uuid) to authenticated;
create index if not exists practice_rounds_daily_idx on public.practice_rounds (game) where game like 'daily:%';

-- Study time and the activity calendar (My progress and study groups). study_days keeps, for each user and day,
-- the seconds the app was open and in use (counted in the browser while the tab is visible and the user is active).
-- my_calendar / group_calendar give one row per active day: activities that day (PYQs answered, tests finished,
-- Practice rounds, Active Recall questions, planner topics updated) and seconds studied, in the caller's time zone.
create table if not exists public.study_days (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  day date not null,
  seconds integer not null default 0 check (seconds between 0 and 86400),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.study_days enable row level security;
revoke all on public.study_days from anon, authenticated;
grant select on public.study_days to authenticated;
drop policy if exists "own study days: read" on public.study_days;
create policy "own study days: read" on public.study_days for select to authenticated using ((select auth.uid()) = user_id);

-- add time to a day (at most 15 minutes per call; a day holds at most 24 hours; only yesterday, today or tomorrow,
-- so a browser in any time zone can report its own date)
create or replace function public.add_study_time(p_day date, p_seconds integer)
returns void language plpgsql volatile security definer set search_path = ''
as $$
declare uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'NOT_SIGNED_IN'; end if;
  if p_seconds is null or p_seconds <= 0 then return; end if;
  if p_day is null or p_day < (now() at time zone 'UTC')::date - 1 or p_day > (now() at time zone 'UTC')::date + 1 then return; end if;
  insert into public.study_days (user_id, day, seconds) values (uid, p_day, least(p_seconds, 900))
  on conflict (user_id, day) do update set seconds = least(86400, public.study_days.seconds + least(excluded.seconds, 900)), updated_at = now();
end $$;

-- a known time zone name, or India's
create or replace function public.safe_tz(p_tz text)
returns text language sql stable set search_path = ''
as $$ select case when exists (select 1 from pg_catalog.pg_timezone_names t where t.name = p_tz) then p_tz else 'Asia/Kolkata' end $$;

-- one user's activity per day for the last p_days days (at most 400)
create or replace function public.user_calendar(uid uuid, p_days integer, p_tz text)
returns table (day date, actions bigint, seconds bigint)
language sql stable security definer set search_path = ''
as $$
  with tz as (select public.safe_tz(p_tz) as z),
  since as (select ((now() at time zone (select z from tz))::date - least(greatest(coalesce(p_days, 365), 1), 400) + 1) as d),
  acts as (
    select (p.updated_at at time zone (select z from tz))::date as day from public.practice p where p.user_id = uid
    union all select (x.completed_at at time zone (select z from tz))::date from public.tests x where x.user_id = uid
    union all select (g.completed_at at time zone (select z from tz))::date from public.practice_rounds g where g.user_id = uid
    union all select (s.seen_at at time zone (select z from tz))::date from public.recall_seen s where s.user_id = uid
    union all select (n.updated_at at time zone (select z from tz))::date from public.planner_nodes n where n.user_id = uid
  ),
  a as (select acts.day, count(*) as n from acts where acts.day >= (select d from since) group by acts.day),
  t as (select sd.day, sd.seconds::bigint as s from public.study_days sd where sd.user_id = uid and sd.day >= (select d from since))
  select coalesce(a.day, t.day), coalesce(a.n, 0), coalesce(t.s, 0)
  from a full join t on t.day = a.day
  order by 1;
$$;

create or replace function public.my_calendar(p_days integer default 365, p_tz text default 'Asia/Kolkata')
returns table (day date, actions bigint, seconds bigint)
language sql stable security definer set search_path = ''
as $$ select * from public.user_calendar((select auth.uid()), p_days, p_tz) where (select auth.uid()) is not null $$;

-- every member's activity per day, for members only (at most 120 days)
create or replace function public.group_calendar(gid uuid, p_days integer default 84, p_tz text default 'Asia/Kolkata')
returns table (user_id uuid, day date, actions bigint, seconds bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_group_member(gid) then raise exception 'NOT_MEMBER'; end if;
  return query
  select m.user_id, c.day, c.actions, c.seconds
  from public.group_members m cross join lateral public.user_calendar(m.user_id, least(coalesce(p_days, 84), 120), p_tz) c
  where m.group_id = gid;
end $$;

revoke all on function public.add_study_time(date, integer), public.safe_tz(text), public.user_calendar(uuid, integer, text),
  public.my_calendar(integer, text), public.group_calendar(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.add_study_time(date, integer), public.my_calendar(integer, text), public.group_calendar(uuid, integer, text) to authenticated;

-- ------------------------------------------------------------------ reviews and coffee clicks
-- Reviews from the card shown after 15 minutes, and clicks on "Buy me a coffee".
-- Visitors can only add a row. Nobody can read these tables through the app: read them here, in the SQL editor.
-- Safe to run more than once.

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  ratings jsonb not null default '{}'::jsonb check (jsonb_typeof(ratings) = 'object' and char_length(ratings::text) <= 1000),
  favourite text check (char_length(favourite) <= 60),
  weak text check (char_length(weak) <= 1000),
  suggestion text check (char_length(suggestion) <= 2000)
);

create table if not exists public.coffee_clicks (
  id bigint generated always as identity primary key,
  clicked_at timestamptz not null default now(),
  visitor uuid not null, -- a random number kept in the visitor's browser: one browser counts as one person
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  place text not null check (place in ('top bar', 'phone menu', 'card', 'footer'))
);
create index if not exists coffee_clicks_visitor on public.coffee_clicks (visitor);

alter table public.reviews enable row level security;
alter table public.coffee_clicks enable row level security;
revoke all on public.reviews, public.coffee_clicks from anon, authenticated;
grant insert on public.reviews, public.coffee_clicks to anon, authenticated;

drop policy if exists "anyone: send a review" on public.reviews;
create policy "anyone: send a review" on public.reviews for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
drop policy if exists "anyone: record a coffee click" on public.coffee_clicks;
create policy "anyone: record a coffee click" on public.coffee_clicks for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

-- The owner's numbers page and the visit counter are set up by a file of their own: supabase/admin.sql
