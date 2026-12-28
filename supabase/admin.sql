-- The owner's numbers page (/adminassrujith), and a small visit counter for it.
-- Safe to run more than once. The first time only: near the end, put the email you sign in to UPSCAtlas with.

-- who may open the page. Nobody can read or change this list through the app.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- one row for each browser, section and day. The visitor is a random number, not a name.
create table if not exists public.visits (
  visit_day date not null default ((now() at time zone 'Asia/Kolkata')::date),
  visitor uuid not null,
  section text not null check (section ~ '^[a-z-]{2,30}$'),
  phone boolean not null default false,
  primary key (visit_day, visitor, section)
);
-- the kind of device, and the state (IN-TG) or country (US) it was in; visits from before this only know "phone" or not
alter table public.visits add column if not exists device text check (device in ('mobile', 'tablet', 'laptop'));
alter table public.visits add column if not exists region text check (region ~ '^[A-Z]{2}(-[A-Z0-9]{1,3})?$');
update public.visits set device = 'mobile' where phone and device is null;

-- time and clicks on each page, for each browser and day; kept for 100 days
create table if not exists public.page_days (
  visit_day date not null default ((now() at time zone 'Asia/Kolkata')::date),
  visitor uuid not null,
  page text not null check (page ~ '^/[a-z0-9/_-]{0,118}$'),
  section text not null check (section ~ '^[a-z-]{2,30}$'),
  seconds integer not null default 0 check (seconds between 0 and 86400),
  clicks integer not null default 0 check (clicks between 0 and 100000),
  user_id uuid references auth.users (id) on delete set null, -- empty for a guest
  primary key (visit_day, visitor, page)
);

-- what guests answered (signed-in people have their own tables); kept for 100 days
create table if not exists public.guest_answers (
  visit_day date not null default ((now() at time zone 'Asia/Kolkata')::date),
  visitor uuid not null,
  kind text not null check (kind in ('pyq', 'test', 'daily', 'game', 'recall')),
  answered integer not null check (answered between 0 and 100000),
  correct integer not null check (correct between 0 and answered),
  primary key (visit_day, visitor, kind)
);

-- where each open browser is now; a row is removed a day after it was last seen
create table if not exists public.live (
  visitor uuid primary key,
  user_id uuid references auth.users (id) on delete cascade,
  page text not null check (page ~ '^/[a-z0-9/_-]{0,118}$'),
  device text check (device in ('mobile', 'tablet', 'laptop')),
  region text check (region ~ '^[A-Z]{2}(-[A-Z0-9]{1,3})?$'),
  since timestamptz not null default now(),
  seen_at timestamptz not null default now()
);

alter table public.visits enable row level security;
alter table public.page_days enable row level security;
alter table public.guest_answers enable row level security;
alter table public.live enable row level security;
revoke all on public.visits, public.page_days, public.guest_answers, public.live from anon, authenticated;

-- an open page reports itself through this about once a minute, and can do nothing else
create or replace function public.visit_ping(p_visitor uuid, p_section text, p_page text, p_device text, p_region text, p_seconds integer, p_clicks integer, p_answers jsonb default null)
returns void language plpgsql volatile security definer set search_path = ''
as $$
begin
  if p_visitor is null then return; end if;
  insert into public.visits as v (visitor, section, phone, device, region)
    values (p_visitor, p_section, coalesce(p_device = 'mobile', false), p_device, p_region)
    on conflict (visit_day, visitor, section) do update set device = excluded.device, region = coalesce(excluded.region, v.region)
    where v.device is null or v.region is null;
  insert into public.page_days as d (visitor, page, section, seconds, clicks, user_id)
    values (p_visitor, p_page, p_section, least(greatest(coalesce(p_seconds, 0), 0), 120), least(greatest(coalesce(p_clicks, 0), 0), 500), (select auth.uid()))
    on conflict (visit_day, visitor, page) do update set seconds = least(86400, d.seconds + excluded.seconds),
      clicks = least(100000, d.clicks + excluded.clicks), user_id = coalesce(excluded.user_id, d.user_id);
  if (select auth.uid()) is null and jsonb_typeof(p_answers) = 'object' then -- {"pyq": [answered, right], …}
    insert into public.guest_answers as g (visitor, kind, answered, correct)
      select p_visitor, k.kind, k.n, least(k.n, k.r) from (
        select e.key as kind, least(3000, (e.value ->> 0)::integer) as n, greatest(0, (e.value ->> 1)::integer) as r
        from jsonb_each(p_answers) e where e.key in ('pyq', 'test', 'daily', 'game', 'recall')) k
      where k.n > 0
      on conflict (visit_day, visitor, kind) do update set
        answered = least(100000, g.answered + excluded.answered), correct = least(100000, g.correct + excluded.correct);
  end if;
  insert into public.live as l (visitor, user_id, page, device, region)
    values (p_visitor, (select auth.uid()), p_page, p_device, p_region)
    on conflict (visitor) do update set user_id = excluded.user_id, page = excluded.page, device = excluded.device,
      region = coalesce(excluded.region, l.region), seen_at = now(),
      since = case when l.seen_at < now() - interval '5 minutes' then now() else l.since end;
  delete from public.live where seen_at < now() - interval '1 day';
  delete from public.guest_answers where visit_day < (now() at time zone 'Asia/Kolkata')::date - 100;
  delete from public.page_days where visit_day < (now() at time zone 'Asia/Kolkata')::date - 100;
end $$;
revoke all on function public.visit_ping(uuid, text, text, text, text, integer, integer, jsonb) from public, anon, authenticated;
grant execute on function public.visit_ping(uuid, text, text, text, text, integer, integer, jsonb) to anon, authenticated;

-- the first version of the counter, for tabs that were open before the change
drop function if exists public.record_visit(uuid, text, text);
create or replace function public.record_visit(p_visitor uuid, p_section text, p_phone boolean default false)
returns void language sql volatile security definer set search_path = ''
as $$
  insert into public.visits (visitor, section, phone, device) values (p_visitor, p_section, coalesce(p_phone, false), case when p_phone then 'mobile' end)
  on conflict (visit_day, visitor, section) do nothing;
$$;
revoke all on function public.record_visit(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.record_visit(uuid, text, boolean) to anon, authenticated;

-- who is on the site now (seen in the last two and a half minutes), for the owner only
create or replace function public.admin_live()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'NOT_ADMIN';
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.visitor, 'name', k.name, 'email', k.email, 'page', k.page, 'device', k.device,
      'region', k.region, 'seconds', k.seconds) order by k.seconds desc), '[]'::jsonb)
    from (
      select l.visitor, u.raw_user_meta_data ->> 'name' as name, u.email::text as email, l.page, l.device, l.region,
        extract(epoch from now() - l.since)::integer as seconds
      from public.live l left join auth.users u on u.id = l.user_id
      where l.seen_at > now() - interval '150 seconds'
      order by l.seen_at desc limit 300
    ) k
  );
end $$;
revoke all on function public.admin_live() from public, anon, authenticated;
grant execute on function public.admin_live() to authenticated;

-- everything else the page shows, for the owner only: anyone else gets NOT_ADMIN
create or replace function public.admin_report(p_days integer default 30)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_tz constant text := 'Asia/Kolkata';
  v_n integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_today date := (now() at time zone v_tz)::date;
  v_first date := v_today - v_n + 1;          -- the first day shown
  v_prior date := v_today - 2 * v_n + 1;      -- the same number of days before that, to compare
  v_since timestamptz := (v_first::timestamp at time zone v_tz);
  v_from timestamptz := (v_prior::timestamp at time zone v_tz);
  v_report jsonb;
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'NOT_ADMIN';
  end if;

  with acts as ( -- what signed-in people did: the kind, how many questions, seconds studied
    select p.user_id as uid, (p.updated_at at time zone v_tz)::date as d, 'pyq' as kind, 1 as q, 0 as s from public.practice p where p.updated_at >= v_from
    union all select t.user_id, (t.completed_at at time zone v_tz)::date, 'test', t.attempted, 0 from public.tests t where t.completed_at >= v_from
    union all select g.user_id, (g.completed_at at time zone v_tz)::date, case when g.game like 'daily:%' then 'daily' else 'game' end, g.total, 0
      from public.practice_rounds g where g.completed_at >= v_from
    union all select r.user_id, (r.seen_at at time zone v_tz)::date, 'recall', 1, 0 from public.recall_seen r where r.seen_at >= v_from
    union all select sd.user_id, sd.day, 'time', 0, sd.seconds from public.study_days sd where sd.day >= v_prior
  ),
  act_days as (
    select a.d, count(distinct a.uid) as learners, sum(a.s) as s,
      coalesce(sum(a.q) filter (where a.kind = 'pyq'), 0) as pyq, coalesce(sum(a.q) filter (where a.kind = 'test'), 0) as test,
      coalesce(sum(a.q) filter (where a.kind = 'daily'), 0) as daily, coalesce(sum(a.q) filter (where a.kind = 'game'), 0) as game,
      coalesce(sum(a.q) filter (where a.kind = 'recall'), 0) as recall
    from acts a group by a.d
  ),
  signups as (select (u.created_at at time zone v_tz)::date as d, count(*) as c from auth.users u where u.created_at >= v_from group by 1),
  visit_days as (select v.visit_day as d, count(distinct v.visitor) as c from public.visits v where v.visit_day >= v_first group by v.visit_day),
  cal as (select x::date as d from generate_series(v_first::timestamp, v_today::timestamp, interval '1 day') x),
  every_day as (
    select jsonb_agg(jsonb_build_object('day', c.d, 'visitors', coalesce(vd.c, 0), 'accounts', coalesce(su.c, 0),
      'learners', coalesce(ad.learners, 0), 'seconds', coalesce(ad.s, 0), 'pyq', coalesce(ad.pyq, 0), 'test', coalesce(ad.test, 0),
      'daily', coalesce(ad.daily, 0), 'game', coalesce(ad.game, 0), 'recall', coalesce(ad.recall, 0)) order by c.d) as j
    from cal c left join visit_days vd on vd.d = c.d left join signups su on su.d = c.d left join act_days ad on ad.d = c.d
  ),
  totals as (
    select jsonb_build_object(
      'visitors', (select count(distinct v.visitor) from public.visits v where v.visit_day >= v_first),
      'accounts', (select coalesce(sum(su.c), 0) from signups su where su.d >= v_first),
      'learners', count(distinct a.uid), 'seconds', coalesce(sum(a.s), 0),
      'pyq', coalesce(sum(a.q) filter (where a.kind = 'pyq'), 0), 'test', coalesce(sum(a.q) filter (where a.kind = 'test'), 0),
      'daily', coalesce(sum(a.q) filter (where a.kind = 'daily'), 0), 'game', coalesce(sum(a.q) filter (where a.kind = 'game'), 0),
      'recall', coalesce(sum(a.q) filter (where a.kind = 'recall'), 0)) as j
    from acts a where a.d >= v_first
  ),
  prior as (
    select jsonb_build_object(
      'visitors', (select count(distinct v.visitor) from public.visits v where v.visit_day >= v_prior and v.visit_day < v_first),
      'accounts', (select coalesce(sum(su.c), 0) from signups su where su.d < v_first),
      'learners', count(distinct a.uid), 'seconds', coalesce(sum(a.s), 0),
      'pyq', coalesce(sum(a.q) filter (where a.kind = 'pyq'), 0), 'test', coalesce(sum(a.q) filter (where a.kind = 'test'), 0),
      'daily', coalesce(sum(a.q) filter (where a.kind = 'daily'), 0), 'game', coalesce(sum(a.q) filter (where a.kind = 'game'), 0),
      'recall', coalesce(sum(a.q) filter (where a.kind = 'recall'), 0)) as j
    from acts a where a.d < v_first
  ),
  sections as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.section, 'people', k.c, 'seconds', coalesce(z.s, 0), 'clicks', coalesce(z.k, 0)) order by k.c desc), '[]'::jsonb) as j
    from (select v.section, count(distinct v.visitor) as c from public.visits v where v.visit_day >= v_first group by v.section) k
    left join (select d.section, sum(d.seconds) as s, sum(d.clicks) as k from public.page_days d where d.visit_day >= v_first group by d.section) z on z.section = k.section
  ),
  pages as (
    select coalesce(jsonb_agg(jsonb_build_object('page', k.page, 'section', k.section, 'people', k.c, 'seconds', k.s, 'clicks', k.clicks) order by k.c desc, k.s desc), '[]'::jsonb) as j
    from (select d.page, d.section, count(distinct d.visitor) as c, sum(d.seconds) as s, sum(d.clicks) as clicks from public.page_days d
      where d.visit_day >= v_first group by d.page, d.section order by 3 desc, 4 desc limit 500) k
  ),
  known as ( -- a browser that signed in at any time in these days is that account's, not a guest's
    select d.visitor, (array_agg(d.user_id order by d.visit_day desc) filter (where d.user_id is not null))[1] as uid,
      count(distinct d.visit_day) as days_here, sum(d.seconds) as s, sum(d.clicks) as clicks
    from public.page_days d where d.visit_day >= v_first group by d.visitor
  ),
  audience as (
    select jsonb_build_object(
      'guest', jsonb_build_object('people', count(*) filter (where k.uid is null), 'seconds', coalesce(sum(k.s) filter (where k.uid is null), 0),
        'clicks', coalesce(sum(k.clicks) filter (where k.uid is null), 0), 'again', count(*) filter (where k.uid is null and k.days_here > 1)),
      'member', jsonb_build_object('people', count(*) filter (where k.uid is not null), 'seconds', coalesce(sum(k.s) filter (where k.uid is not null), 0),
        'clicks', coalesce(sum(k.clicks) filter (where k.uid is not null), 0), 'again', count(*) filter (where k.uid is not null and k.days_here > 1))) as j
    from known k
  ),
  guest_sections as (
    select coalesce(jsonb_agg(jsonb_build_object('id', x.section, 'people', x.c, 'seconds', x.s, 'clicks', x.clicks) order by x.c desc, x.s desc), '[]'::jsonb) as j
    from (select d.section, count(distinct d.visitor) as c, sum(d.seconds) as s, sum(d.clicks) as clicks
      from public.page_days d join known k on k.visitor = d.visitor where d.visit_day >= v_first and k.uid is null group by d.section) x
  ),
  guest_scores as (
    select coalesce(jsonb_agg(jsonb_build_object('id', x.kind, 'people', x.c, 'answered', x.n, 'correct', x.r) order by x.n desc), '[]'::jsonb) as j
    from (select g.kind, count(distinct g.visitor) as c, sum(g.answered) as n, sum(g.correct) as r
      from public.guest_answers g where g.visit_day >= v_first group by g.kind) x
  ),
  click_rows as (
    select coalesce(k.uid, d.visitor) as who, d.section, sum(d.clicks) as clicks, sum(d.seconds) as s
    from public.page_days d join known k on k.visitor = d.visitor where d.visit_day >= v_first group by 1, 2
  ),
  clickers as ( -- each person's clicks, section by section
    select coalesce(jsonb_agg(jsonb_build_object('id', k.who, 'name', u.raw_user_meta_data ->> 'name', 'email', u.email, 'clicks', k.clicks, 'seconds', k.s,
      'sections', k.sections) order by k.clicks desc, k.s desc), '[]'::jsonb) as j
    from (select c.who, sum(c.clicks) as clicks, sum(c.s) as s,
        jsonb_agg(jsonb_build_object('id', c.section, 'clicks', c.clicks, 'seconds', c.s) order by c.clicks desc, c.s desc) as sections
      from click_rows c group by c.who order by 2 desc, 3 desc limit 200) k
    left join auth.users u on u.id = k.who
  ),
  devices as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.device, 'people', k.c) order by k.c desc), '[]'::jsonb) as j
    from (select coalesce(w.device, 'unknown') as device, count(*) as c
      from (select v.visitor, max(v.device) as device from public.visits v where v.visit_day >= v_first group by v.visitor) w group by 1) k
  ),
  regions as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.region, 'people', k.c) order by k.c desc), '[]'::jsonb) as j
    from (select coalesce(w.region, 'unknown') as region, count(*) as c
      from (select v.visitor, max(v.region) as region from public.visits v where v.visit_day >= v_first group by v.visitor) w group by 1) k
  ),
  exams as ( -- PYQs answered in practice, by exam and year: the id is "2011-A-001" for UPSC, "cds-gs-2018-…" for the others
    select coalesce(jsonb_agg(jsonb_build_object('exam', k.exam, 'year', k.yr, 'people', k.people, 'n', k.n) order by k.n desc), '[]'::jsonb) as j
    from (select case when p.question_id ~ '^[0-9]{4}-' then 'cse' else substring(p.question_id from '^([a-z-]+?)-[0-9]{4}') end as exam,
        substring(p.question_id from '((?:19|20)[0-9]{2})-') as yr, count(distinct p.user_id) as people, count(*) as n
      from public.practice p where p.updated_at >= v_since group by 1, 2 order by 4 desc limit 300) k
  ),
  papers as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.paper, 'people', k.people, 'times', k.times, 'n', k.n, 'correct', k.correct, 'answered', k.answered) order by k.times desc), '[]'::jsonb) as j
    from (select t.paper, count(distinct t.user_id) as people, count(*) as times, sum(t.total) as n, sum(t.correct) as correct, sum(t.attempted) as answered
      from public.tests t where t.completed_at >= v_since group by t.paper) k
  ),
  games as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.game, 'people', k.people, 'times', k.times, 'correct', k.correct, 'answered', k.answered) order by k.times desc), '[]'::jsonb) as j
    from (select case when g.game like 'daily:%' then 'daily' else split_part(g.game, ':', 1) || ':' || split_part(g.game, ':', 2) end as game,
        count(distinct g.user_id) as people, count(*) as times, sum(g.correct) as correct, sum(g.total) as answered
      from public.practice_rounds g where g.completed_at >= v_since group by 1 order by 3 desc limit 100) k
  ),
  chapters as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.chapter, 'people', k.people, 'n', k.n) order by k.n desc), '[]'::jsonb) as j
    from (select split_part(r.question_id, '/', 1) || '/' || split_part(r.question_id, '/', 2) as chapter, count(distinct r.user_id) as people, count(*) as n
      from public.recall_seen r where r.seen_at >= v_since group by 1 order by 3 desc limit 200) k
  ),
  stars as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'stars', k.stars, 'votes', k.votes) order by k.stars desc, k.votes desc), '[]'::jsonb) as j
    from (select e.key as id, round(avg(e.value::numeric), 1) as stars, count(*) as votes
      from public.reviews rv cross join lateral jsonb_each_text(rv.ratings) e where e.value ~ '^[1-5]$' group by e.key) k
  ),
  liked as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.favourite, 'votes', k.votes) order by k.votes desc), '[]'::jsonb) as j
    from (select rv.favourite, count(*) as votes from public.reviews rv where rv.favourite is not null group by rv.favourite) k
  ),
  words as (
    select coalesce(jsonb_agg(jsonb_build_object('at', k.created_at, 'weak', k.weak, 'suggestion', k.suggestion) order by k.created_at desc), '[]'::jsonb) as j
    from (select rv.created_at, rv.weak, rv.suggestion from public.reviews rv where rv.weak is not null or rv.suggestion is not null order by rv.created_at desc limit 100) k
  ),
  mail as (
    select coalesce(jsonb_agg(jsonb_build_object('at', k.created_at, 'name', k.name, 'email', k.email, 'message', k.message, 'page', k.page) order by k.created_at desc), '[]'::jsonb) as j
    from (select m.created_at, m.name, m.email, m.message, m.page from public.messages m order by m.created_at desc limit 100) k
  ),
  people as (
    select coalesce(jsonb_agg(jsonb_build_object('name', u.raw_user_meta_data ->> 'name', 'email', u.email, 'joined', u.created_at, 'last', k.last_day,
      'seconds', k.s, 'pyq', k.pyq, 'test', k.test, 'daily', k.daily, 'game', k.game, 'recall', k.recall) order by k.s desc, k.q desc), '[]'::jsonb) as j
    from (select a.uid, max(a.d) as last_day, sum(a.s) as s, sum(a.q) as q,
        coalesce(sum(a.q) filter (where a.kind = 'pyq'), 0) as pyq, coalesce(sum(a.q) filter (where a.kind = 'test'), 0) as test,
        coalesce(sum(a.q) filter (where a.kind = 'daily'), 0) as daily, coalesce(sum(a.q) filter (where a.kind = 'game'), 0) as game,
        coalesce(sum(a.q) filter (where a.kind = 'recall'), 0) as recall
      from acts a where a.d >= v_first group by a.uid order by 3 desc, 4 desc limit 100) k
    join auth.users u on u.id = k.uid
  ),
  writers as ( -- who keeps notes, and how many pages; never what is in them
    select coalesce(jsonb_agg(jsonb_build_object('name', u.raw_user_meta_data ->> 'name', 'email', u.email, 'pages', k.pages, 'last', k.last_at) order by k.last_at desc), '[]'::jsonb) as j
    from (select np.user_id, count(*) as pages, max(np.updated_at) as last_at from public.notes_pages np
      where np.record ->> 'del' is null and np.record ->> 'hidden' is null group by np.user_id order by 3 desc limit 200) k
    join auth.users u on u.id = k.user_id
  ),
  coffee as (
    select jsonb_build_object(
      'people', (select count(distinct c.visitor) from public.coffee_clicks c),
      'clicks', (select count(*) from public.coffee_clicks c),
      'places', (select coalesce(jsonb_agg(jsonb_build_object('id', k.place, 'people', k.c) order by k.c desc), '[]'::jsonb)
        from (select c.place, count(distinct c.visitor) as c from public.coffee_clicks c group by c.place) k)) as j
  )
  select jsonb_build_object(
    'days', every_day.j, 'totals', totals.j, 'prior', prior.j, 'sections', sections.j, 'pages', pages.j, 'clickers', clickers.j,
    'audience', audience.j, 'guest_sections', guest_sections.j, 'guest_scores', guest_scores.j, 'devices', devices.j, 'regions', regions.j,
    'exams', exams.j, 'papers', papers.j, 'games', games.j, 'chapters', chapters.j,
    'stars', stars.j, 'liked', liked.j, 'words', words.j, 'messages', mail.j, 'people', people.j, 'writers', writers.j, 'coffee', coffee.j,
    'all_accounts', (select count(*) from auth.users),
    'reviews', (select count(*) from public.reviews),
    'counting_since', (select min(v.visit_day) from public.visits v))
  into v_report
  from every_day, totals, prior, sections, pages, clickers, audience, guest_sections, guest_scores, devices, regions, exams, papers, games, chapters, stars, liked, words, mail, people, writers, coffee;
  return v_report;
end $$;
revoke all on function public.admin_report(integer) from public, anon, authenticated;
grant execute on function public.admin_report(integer) to authenticated;

-- the owner (first time only): change the email, then run
insert into public.admins (user_id) select id from auth.users where email = lower('YOUR-SIGN-IN-EMAIL') on conflict do nothing;

-- a test of everything above, as the owner. If any part is wrong, this stops with an error. Its test visits are taken back.
do $$
declare v_owner uuid := (select a.user_id from public.admins a limit 1);
begin
  if v_owner is null then return; end if;
  begin
    perform set_config('request.jwt.claim.sub', '', true);
    perform set_config('request.jwt.claims', '', true);
    perform public.visit_ping(gen_random_uuid(), 'home', '/', 'laptop', 'IN-TG', 30, 4, '{"pyq": [2, 1]}');
    perform set_config('request.jwt.claim.sub', v_owner::text, true);
    perform set_config('request.jwt.claims', json_build_object('sub', v_owner)::text, true);
    perform public.visit_ping(gen_random_uuid(), 'home', '/', 'mobile', 'IN-TG', 30, 4);
    if jsonb_array_length(public.admin_live()) < 2 then raise exception 'the live list did not show the test visits'; end if;
    if jsonb_array_length(public.admin_report(30) -> 'guest_scores') < 1 then raise exception 'the report came back empty'; end if;
    raise exception 'TEST_DONE';
  exception when others then
    if sqlerrm <> 'TEST_DONE' then raise; end if;
  end;
end $$;

-- this shows who can open the page. No row here means the email above has no UPSCAtlas account.
select u.email as can_open_the_admin_page from public.admins a join auth.users u on u.id = a.user_id;
