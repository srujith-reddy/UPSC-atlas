-- Filters, guest sign-ups, retention and study hours for the owner's page. Run it once, after admin.sql; it is safe to run again.
-- It only adds two functions that read. No table changes, and nothing already saved is touched.
create or replace function public.admin_visits(p_days integer default 30, p_who text default null, p_device text default null, p_region text default null)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_tz constant text := 'Asia/Kolkata';
  v_n integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_today date := (now() at time zone v_tz)::date;
  v_first date := v_today - v_n + 1;
  v_report jsonb;
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'NOT_ADMIN';
  end if;

  with seen as (
    select v.visitor, coalesce(max(v.device), 'unknown') as device, coalesce(max(v.region), 'unknown') as region
    from public.visits v where v.visit_day >= v_first group by v.visitor
  ),
  linked as ( -- the account a browser signed in to, if any
    select d.visitor, (array_agg(d.user_id order by d.visit_day desc))[1] as uid
    from public.page_days d where d.user_id is not null group by d.visitor
  ),
  everyone as (
    select s.visitor, s.device, s.region, l.uid, coalesce(l.uid, s.visitor) as person, f.first_day, (u.created_at at time zone v_tz)::date as joined, u.created_at,
      -- signed up: the browser was here first, and the account was made on that day or later, within these days
      case when u.id is null then 'guest'
        when (u.created_at at time zone v_tz)::date >= greatest(f.first_day, v_first) then 'signed up' else 'member' end as kind
    from seen s
    left join linked l on l.visitor = s.visitor
    left join auth.users u on u.id = l.uid
    cross join lateral (select min(v.visit_day) as first_day from public.visits v where v.visitor = s.visitor) f
  ),
  placed as (
    select * from everyone e where (p_device is null or e.device = p_device) and (p_region is null or e.region = p_region)
  ),
  kept as (
    select * from placed e where p_who is null or (p_who = 'guest') = (e.uid is null)
  ),
  came as (select * from placed e where e.kind in ('guest', 'signed up')), -- everyone who came without an account
  every_day as (
    select jsonb_agg(jsonb_build_object('day', c.d, 'visitors', coalesce(k.c, 0)) order by c.d) as j
    from (select x::date as d from generate_series(v_first::timestamp, v_today::timestamp, interval '1 day') x) c
    left join (select v.visit_day, count(distinct v.visitor) as c from public.visits v join kept on kept.visitor = v.visitor
      where v.visit_day >= v_first group by v.visit_day) k on k.visit_day = c.d
  ),
  page_rows as (
    select d.page, d.section, d.visitor, d.seconds, d.clicks, kept.person from public.page_days d join kept on kept.visitor = d.visitor where d.visit_day >= v_first
  ),
  sections as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.section, 'people', k.c, 'seconds', coalesce(z.s, 0), 'clicks', coalesce(z.k, 0)) order by k.c desc), '[]'::jsonb) as j
    from (select v.section, count(distinct v.visitor) as c from public.visits v join kept on kept.visitor = v.visitor where v.visit_day >= v_first group by v.section) k
    left join (select r.section, sum(r.seconds) as s, sum(r.clicks) as k from page_rows r group by r.section) z on z.section = k.section
  ),
  pages as (
    select coalesce(jsonb_agg(jsonb_build_object('page', k.page, 'section', k.section, 'people', k.c, 'seconds', k.s, 'clicks', k.clicks) order by k.c desc, k.s desc), '[]'::jsonb) as j
    from (select r.page, r.section, count(distinct r.visitor) as c, sum(r.seconds) as s, sum(r.clicks) as clicks from page_rows r
      group by r.page, r.section order by 3 desc, 4 desc limit 500) k
  ),
  devices as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.device, 'people', k.c) order by k.c desc), '[]'::jsonb) as j
    from (select kept.device, count(*) as c from kept group by kept.device) k
  ),
  regions as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.region, 'people', k.c) order by k.c desc), '[]'::jsonb) as j
    from (select kept.region, count(*) as c from kept group by kept.region) k
  ),
  all_regions as (
    select coalesce(jsonb_agg(k.region order by k.c desc), '[]'::jsonb) as j
    from (select e.region, count(*) as c from everyone e group by e.region) k
  ),
  clickers as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.person, 'name', u.raw_user_meta_data ->> 'name', 'email', u.email, 'clicks', k.clicks, 'seconds', k.s,
      'sections', k.sections) order by k.clicks desc, k.s desc), '[]'::jsonb) as j
    from (select c.person, sum(c.clicks) as clicks, sum(c.s) as s,
        jsonb_agg(jsonb_build_object('id', c.section, 'clicks', c.clicks, 'seconds', c.s) order by c.clicks desc, c.s desc) as sections
      from (select r.person, r.section, sum(r.clicks) as clicks, sum(r.seconds) as s from page_rows r group by r.person, r.section) c
      group by c.person order by 2 desc, 3 desc limit 200) k
    left join auth.users u on u.id = k.person
  ),
  -- guests who became members; the "who" filter does not change this part
  by_device as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.device, 'came', k.came, 'signed', k.signed) order by k.came desc), '[]'::jsonb) as j
    from (select c.device, count(distinct c.person) as came, count(distinct c.uid) as signed from came c group by c.device) k
  ),
  by_region as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.region, 'came', k.came, 'signed', k.signed) order by k.came desc), '[]'::jsonb) as j
    from (select c.region, count(distinct c.person) as came, count(distinct c.uid) as signed from came c group by c.region) k
  ),
  by_section as ( -- sections used up to the day of the sign-up
    select coalesce(jsonb_agg(jsonb_build_object('id', k.section, 'came', k.came, 'signed', k.signed) order by k.came desc), '[]'::jsonb) as j
    from (select v.section, count(distinct c.person) as came, count(distinct c.uid) as signed
      from came c join public.visits v on v.visitor = c.visitor
      where v.visit_day >= v_first and (c.uid is null or v.visit_day <= c.joined) and v.section <> 'account' group by v.section) k
  ),
  new_members as (
    select c.uid, min(c.created_at) as at, min(c.first_day) as first_day, min(c.joined) as joined, max(c.device) as device, max(c.region) as region
    from came c where c.uid is not null group by c.uid
  ),
  spent as ( -- how long each guest stayed, before any sign-up day is over
    select c.person, max(c.uid::text) as uid, coalesce(sum(d.seconds), 0) as s, count(distinct d.page) as pages, count(distinct d.visit_day) as days_here
    from came c join public.page_days d on d.visitor = c.visitor
    where d.visit_day >= v_first and (c.uid is null or d.visit_day <= c.joined) group by c.person
  ),
  stages as (
    select jsonb_build_object('counted', count(*), 'pages2', count(*) filter (where p.pages > 1), 'min1', count(*) filter (where p.s >= 60),
      'min5', count(*) filter (where p.s >= 300), 'min15', count(*) filter (where p.s >= 900), 'again', count(*) filter (where p.days_here > 1)) as j from spent p
  ),
  quality as (
    select jsonb_build_object('counted', count(*), 'seconds', coalesce(sum(q.s), 0), 'pages', coalesce(sum(q.pages), 0), 'one', count(*) filter (where q.pages = 1), 'again', count(*) filter (where q.days_here > 1)) as j
    from (select d.visitor, sum(d.seconds) as s, count(distinct d.page) as pages, count(distinct d.visit_day) as days_here
      from public.page_days d join kept on kept.visitor = d.visitor where d.visit_day >= v_first group by d.visitor) q
  ),
  waited as (
    select coalesce(jsonb_agg(jsonb_build_object('id', k.wait, 'people', k.c) order by k.wait), '[]'::jsonb) as j
    from (select case when m.joined = m.first_day then 0 when m.joined - m.first_day <= 3 then 1 when m.joined - m.first_day <= 7 then 2 else 3 end as wait, count(*) as c
      from new_members m group by 1) k
  ),
  signed_list as (
    select coalesce(jsonb_agg(jsonb_build_object('name', u.raw_user_meta_data ->> 'name', 'email', u.email, 'at', k.at, 'first', k.first_day, 'device', k.device, 'region', k.region,
      'sections', (select coalesce(jsonb_agg(distinct v.section), '[]'::jsonb) from came c join public.visits v on v.visitor = c.visitor
        where c.uid = k.uid and v.visit_day <= k.joined and v.section not in ('account', 'home', 'menus'))) order by k.at desc), '[]'::jsonb) as j
    from (select * from new_members m order by m.at desc limit 100) k join auth.users u on u.id = k.uid
  )
  select jsonb_build_object(
    'days', every_day.j, 'visitors', (select count(*) from kept), 'sections', sections.j, 'pages', pages.j, 'devices', devices.j, 'regions', regions.j,
    'all_regions', all_regions.j, 'quality', quality.j, 'clickers', clickers.j,
    'signups', jsonb_build_object('came', (select count(distinct c.person) from came c), 'signed', (select count(*) from new_members),
      'accounts', (select count(*) from auth.users u where u.created_at >= (v_first::timestamp at time zone v_tz)),
      'since', (select min(d.visit_day) from public.page_days d),
      'devices', by_device.j, 'regions', by_region.j, 'sections', by_section.j, 'waited', waited.j, 'stages', stages.j, 'list', signed_list.j))
  into v_report
  from every_day, sections, pages, devices, regions, all_regions, clickers, by_device, by_region, by_section, waited, stages, quality, signed_list;
  return v_report;
end $$;
revoke all on function public.admin_visits(integer, text, text, text) from public, anon, authenticated;
grant execute on function public.admin_visits(integer, text, text, text) to authenticated;

-- how learners behave over time: all of it comes from answers and study time already saved
create or replace function public.admin_insights(p_days integer default 30)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_tz constant text := 'Asia/Kolkata';
  v_n integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_today date := (now() at time zone v_tz)::date;
  v_first date := v_today - v_n + 1;
  v_week date := date_trunc('week', now() at time zone v_tz)::date; -- this week's Monday
  v_report jsonb;
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'NOT_ADMIN';
  end if;

  with acts as ( -- each hour in which a learner answered something
    select distinct x.uid, date_trunc('hour', x.at at time zone v_tz) as h from (
      select p.user_id as uid, p.updated_at as at from public.practice p
      union all select t.user_id, t.completed_at from public.tests t
      union all select g.user_id, g.completed_at from public.practice_rounds g
      union all select r.user_id, r.seen_at from public.recall_seen r) x
  ),
  act_days as (
    select a.uid, a.h::date as d from acts a union select sd.user_id, sd.day from public.study_days sd where sd.seconds > 0
  ),
  members as (select u.id as uid, (u.created_at at time zone v_tz)::date as joined, date_trunc('week', u.created_at at time zone v_tz)::date as week from auth.users u),
  active as (
    select jsonb_build_object('day', count(distinct x.uid) filter (where x.d = v_today), 'yesterday', count(distinct x.uid) filter (where x.d = v_today - 1),
      'week', count(distinct x.uid) filter (where x.d > v_today - 7), 'week_before', count(distinct x.uid) filter (where x.d > v_today - 14 and x.d <= v_today - 7),
      'month', count(distinct x.uid) filter (where x.d > v_today - 30), 'month_before', count(distinct x.uid) filter (where x.d > v_today - 60 and x.d <= v_today - 30)) as j
    from act_days x
  ),
  cohort_rows as (
    select w.week, s.n as after, (select count(*) from members m where m.week = w.week) as size,
      (select count(distinct x.uid) from members m join act_days x on x.uid = m.uid
        where m.week = w.week and x.d >= w.week + s.n * 7 and x.d < w.week + s.n * 7 + 7) as kept
    from (select v_week - g.n * 7 as week from generate_series(0, 7) as g(n)) w
    cross join lateral generate_series(0, (v_week - w.week) / 7) as s(n)
  ),
  cohorts as (
    select coalesce(jsonb_agg(jsonb_build_object('week', k.week, 'size', k.size, 'kept', k.kept) order by k.week desc), '[]'::jsonb) as j
    from (select c.week, max(c.size) as size, jsonb_agg(c.kept order by c.after) as kept from cohort_rows c group by c.week) k where k.size > 0
  ),
  hours as (
    select coalesce(jsonb_agg(jsonb_build_object('d', k.d, 'h', k.h, 'n', k.n)), '[]'::jsonb) as j
    from (select extract(isodow from a.h)::integer as d, extract(hour from a.h)::integer as h, count(*) as n from acts a where a.h >= v_first group by 1, 2) k
  ),
  fresh as (
    select m.uid, m.joined, count(distinct x.d) as days_active, coalesce(bool_or(x.d >= m.joined + 7), false) as later
    from members m left join act_days x on x.uid = m.uid where m.joined >= v_first group by m.uid, m.joined
  ),
  steps as (
    select jsonb_build_object('joined', count(*), 'studied', count(*) filter (where f.days_active > 0), 'twice', count(*) filter (where f.days_active > 1),
      'old', count(*) filter (where f.joined <= v_today - 7), 'later', count(*) filter (where f.joined <= v_today - 7 and f.later)) as j from fresh f
  )
  select jsonb_build_object('active', active.j, 'cohorts', cohorts.j, 'hours', hours.j, 'steps', steps.j) into v_report from active, cohorts, hours, steps;
  return v_report;
end $$;
revoke all on function public.admin_insights(integer) from public, anon, authenticated;
grant execute on function public.admin_insights(integer) to authenticated;

-- a test of both functions as the owner. If any part is wrong, this stops with an error and nothing is changed.
do $$
declare v_owner uuid := (select a.user_id from public.admins a limit 1);
begin
  if v_owner is null then raise exception 'Run admin.sql first'; end if;
  perform set_config('request.jwt.claim.sub', v_owner::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_owner)::text, true);
  if public.admin_visits(30) -> 'signups' ->> 'came' is null then raise exception 'the report came back empty'; end if;
  if (public.admin_visits(30, 'guest') ->> 'visitors')::integer + (public.admin_visits(30, 'member') ->> 'visitors')::integer <> (public.admin_visits(30) ->> 'visitors')::integer then
    raise exception 'guests and signed-in people do not add up';
  end if;
  perform public.admin_visits(1, 'guest', 'mobile', 'IN-TG');
  if public.admin_insights(30) -> 'steps' ->> 'joined' is null then raise exception 'the second report came back empty'; end if;
end $$;
select 'Ready: refresh the admin page' as result;
