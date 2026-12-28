-- The owner's numbers page (/adminassrujith), and a small visit counter for it.
-- Safe to run more than once. BEFORE YOU RUN IT: near the end, put the email you sign in to UPSCAtlas with.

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
alter table public.visits enable row level security;
revoke all on public.visits from anon, authenticated;

-- a visitor's browser can add its own visit through this, and nothing else
create or replace function public.record_visit(p_visitor uuid, p_section text, p_phone boolean default false)
returns void language sql volatile security definer set search_path = ''
as $$
  insert into public.visits (visitor, section, phone) values (p_visitor, p_section, coalesce(p_phone, false))
  on conflict (visit_day, visitor, section) do nothing;
$$;
revoke all on function public.record_visit(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.record_visit(uuid, text, boolean) to anon, authenticated;

-- everything the page shows, for the owner only: anyone else gets NOT_ADMIN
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

  with acts as ( -- what signed-in people did: day, questions answered, seconds studied
    select p.user_id as uid, (p.updated_at at time zone v_tz)::date as d, 1 as q, 0 as s from public.practice p where p.updated_at >= v_from
    union all select t.user_id, (t.completed_at at time zone v_tz)::date, t.attempted, 0 from public.tests t where t.completed_at >= v_from
    union all select g.user_id, (g.completed_at at time zone v_tz)::date, g.total, 0 from public.practice_rounds g where g.completed_at >= v_from
    union all select r.user_id, (r.seen_at at time zone v_tz)::date, 0, 0 from public.recall_seen r where r.seen_at >= v_from
    union all select sd.user_id, sd.day, 0, sd.seconds from public.study_days sd where sd.day >= v_prior
  ),
  act_days as (select a.d, count(distinct a.uid) as people, sum(a.q) as q, sum(a.s) as s from acts a group by a.d),
  signups as (select (u.created_at at time zone v_tz)::date as d, count(*) as c from auth.users u where u.created_at >= v_from group by 1),
  visit_days as (select v.visit_day as d, count(distinct v.visitor) as c from public.visits v where v.visit_day >= v_first group by v.visit_day),
  cal as (select x::date as d from generate_series(v_first::timestamp, v_today::timestamp, interval '1 day') x),
  daily as (
    select jsonb_agg(jsonb_build_object('day', c.d, 'visitors', coalesce(vd.c, 0), 'accounts', coalesce(su.c, 0),
      'learners', coalesce(ad.people, 0), 'questions', coalesce(ad.q, 0), 'seconds', coalesce(ad.s, 0)) order by c.d) as j
    from cal c left join visit_days vd on vd.d = c.d left join signups su on su.d = c.d left join act_days ad on ad.d = c.d
  ),
  totals as (
    select jsonb_build_object(
      'visitors', (select count(distinct v.visitor) from public.visits v where v.visit_day >= v_first),
      'accounts', (select coalesce(sum(su.c), 0) from signups su where su.d >= v_first),
      'learners', (select count(distinct a.uid) from acts a where a.d >= v_first),
      'questions', (select coalesce(sum(a.q), 0) from acts a where a.d >= v_first),
      'seconds', (select coalesce(sum(a.s), 0) from acts a where a.d >= v_first)) as j
  ),
  prior as (
    select jsonb_build_object(
      'visitors', (select count(distinct v.visitor) from public.visits v where v.visit_day >= v_prior and v.visit_day < v_first),
      'accounts', (select coalesce(sum(su.c), 0) from signups su where su.d < v_first),
      'learners', (select count(distinct a.uid) from acts a where a.d < v_first),
      'questions', (select coalesce(sum(a.q), 0) from acts a where a.d < v_first),
      'seconds', (select coalesce(sum(a.s), 0) from acts a where a.d < v_first)) as j
  ),
  sections as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.section, 'people', k.c) order by k.c desc), '[]'::jsonb) as j
    from (select v.section, count(distinct v.visitor) as c from public.visits v where v.visit_day >= v_first group by v.section) k
  ),
  tools as (
    select jsonb_build_array(
      jsonb_build_object('id', 'PYQs in practice', 'people', (select count(distinct p.user_id) from public.practice p where p.updated_at >= v_since), 'times', (select count(*) from public.practice p where p.updated_at >= v_since), 'unit', 'answers'),
      jsonb_build_object('id', 'Timed tests', 'people', (select count(distinct t.user_id) from public.tests t where t.completed_at >= v_since), 'times', (select count(*) from public.tests t where t.completed_at >= v_since), 'unit', 'tests'),
      jsonb_build_object('id', 'Daily 10', 'people', (select count(distinct g.user_id) from public.practice_rounds g where g.completed_at >= v_since and g.game like 'daily:%'), 'times', (select count(*) from public.practice_rounds g where g.completed_at >= v_since and g.game like 'daily:%'), 'unit', 'sets'),
      jsonb_build_object('id', 'Practice games', 'people', (select count(distinct g.user_id) from public.practice_rounds g where g.completed_at >= v_since and g.game not like 'daily:%'), 'times', (select count(*) from public.practice_rounds g where g.completed_at >= v_since and g.game not like 'daily:%'), 'unit', 'rounds'),
      jsonb_build_object('id', 'Active Recall', 'people', (select count(distinct r.user_id) from public.recall_seen r where r.seen_at >= v_since), 'times', (select count(*) from public.recall_seen r where r.seen_at >= v_since), 'unit', 'questions'),
      jsonb_build_object('id', 'Notes', 'people', (select count(distinct np.user_id) from public.notes_pages np where np.updated_at >= v_since), 'times', (select count(*) from public.notes_pages np where np.updated_at >= v_since and np.record ->> 'del' is null), 'unit', 'pages'),
      jsonb_build_object('id', 'Study groups', 'people', (select count(distinct gm.user_id) from public.group_members gm), 'times', (select count(*) from public.study_groups), 'unit', 'groups in all')) as j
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
    select coalesce(jsonb_agg(jsonb_build_object('name', k.name, 'email', k.email, 'joined', k.joined, 'last', k.last_day, 'questions', k.q, 'seconds', k.s) order by k.s desc, k.q desc), '[]'::jsonb) as j
    from (select u.raw_user_meta_data ->> 'name' as name, u.email::text as email, u.created_at as joined, max(a.d) as last_day, sum(a.q) as q, sum(a.s) as s
      from acts a join auth.users u on u.id = a.uid where a.d >= v_first
      group by u.id, u.email, u.created_at, u.raw_user_meta_data order by sum(a.s) desc, sum(a.q) desc limit 50) k
  ),
  coffee as (
    select jsonb_build_object(
      'people', (select count(distinct c.visitor) from public.coffee_clicks c),
      'clicks', (select count(*) from public.coffee_clicks c),
      'places', (select coalesce(jsonb_agg(jsonb_build_object('id', k.place, 'people', k.c) order by k.c desc), '[]'::jsonb)
        from (select c.place, count(distinct c.visitor) as c from public.coffee_clicks c group by c.place) k)) as j
  )
  select jsonb_build_object(
    'days', daily.j, 'totals', totals.j, 'prior', prior.j, 'sections', sections.j, 'tools', tools.j,
    'stars', stars.j, 'liked', liked.j, 'words', words.j, 'messages', mail.j, 'people', people.j, 'coffee', coffee.j,
    'all_accounts', (select count(*) from auth.users),
    'reviews', (select count(*) from public.reviews),
    'phones', (select count(distinct v.visitor) from public.visits v where v.visit_day >= v_first and v.phone),
    'counting_since', (select min(v.visit_day) from public.visits v))
  into v_report
  from daily, totals, prior, sections, tools, stars, liked, words, mail, people, coffee;
  return v_report;
end $$;
revoke all on function public.admin_report(integer) from public, anon, authenticated;
grant execute on function public.admin_report(integer) to authenticated;

-- the owner: change the email, then run
insert into public.admins (user_id) select id from auth.users where email = lower('YOUR-SIGN-IN-EMAIL') on conflict do nothing;
-- this shows who can open the page. No row here means the email above has no UPSCAtlas account.
select u.email as can_open_the_admin_page from public.admins a join auth.users u on u.id = a.user_id;
