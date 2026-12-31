-- Two things for the owner's page. Run it once, after admin.sql and admin-filters.sql; it is safe to run again.
-- 1. An optional email on a review, so that it can be answered. Visitors can still only add a review; nobody else can read them.
-- 2. Deeper analytics. That part only reads: nothing already saved is touched.

alter table public.reviews add column if not exists email text check (char_length(email) <= 254);

create or replace function public.admin_reviews()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('at', k.created_at, 'weak', k.weak, 'suggestion', k.suggestion, 'email', k.email, 'overall', k.ratings ->> 'overall') order by k.created_at desc), '[]'::jsonb)
    from (select rv.created_at, rv.weak, rv.suggestion, rv.email, rv.ratings from public.reviews rv
      where rv.weak is not null or rv.suggestion is not null or rv.email is not null order by rv.created_at desc limit 100) k);
end $$;
revoke all on function public.admin_reviews() from public, anon, authenticated;
grant execute on function public.admin_reviews() to authenticated;

create or replace function public.admin_deep(p_days integer default 30, p_who text default null, p_device text default null, p_region text default null)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_tz constant text := 'Asia/Kolkata';
  v_n integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_today date := (now() at time zone v_tz)::date;
  v_first date := v_today - v_n + 1;
  v_prior date := v_today - 2 * v_n + 1;
  v_since timestamptz := (v_first::timestamp at time zone v_tz);
  v_visits jsonb;
  v_people jsonb;
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'NOT_ADMIN';
  end if;

  -- visitors; the filters change only this part
  with linked as (
    select d.visitor, (array_agg(d.user_id order by d.visit_day desc))[1] as uid from public.page_days d where d.user_id is not null group by d.visitor
  ),
  kept as (
    select s.visitor, s.region, s.first_day, l.uid is not null as member
    from (select v.visitor, coalesce(max(v.device), 'unknown') as device, coalesce(max(v.region), 'unknown') as region, min(v.visit_day) as first_day
      from public.visits v group by v.visitor) s
    left join linked l on l.visitor = s.visitor
    where (p_device is null or s.device = p_device) and (p_region is null or s.region = p_region) and (p_who is null or (p_who = 'member') = (l.uid is not null))
  ),
  here as (select distinct v.visit_day as d, v.visitor from public.visits v where v.visit_day >= v_prior),
  by_day as (
    select h.d, count(*) as c, count(*) filter (where k.first_day = h.d) as fresh, count(*) filter (where k.member) as members
    from here h join kept k on k.visitor = h.visitor group by h.d
  ),
  every_day as (
    select jsonb_agg(jsonb_build_object('day', c.d, 'fresh', coalesce(n.fresh, 0), 'again', coalesce(n.c - n.fresh, 0), 'members', coalesce(n.members, 0),
      'guests', coalesce(n.c - n.members, 0), 'before', coalesce(b.c, 0)) order by c.d) as j
    from (select x::date as d from generate_series(v_first::timestamp, v_today::timestamp, interval '1 day') x) c
    left join by_day n on n.d = c.d left join by_day b on b.d = c.d - v_n
  ),
  spent as ( -- minutes on the site in these days, in six steps
    select coalesce(jsonb_agg(jsonb_build_object('id', x.step, 'member', x.member, 'people', x.c)), '[]'::jsonb) as j
    from (select t.member, case when t.s < 60 then 0 when t.s < 300 then 1 when t.s < 900 then 2 when t.s < 1800 then 3 when t.s < 3600 then 4 else 5 end as step, count(*) as c
      from (select k.visitor, k.member, sum(d.seconds) as s from public.page_days d join kept k on k.visitor = d.visitor where d.visit_day >= v_first group by k.visitor, k.member) t
      group by 1, 2) x
  ),
  often as ( -- on how many days they came
    select coalesce(jsonb_agg(jsonb_build_object('id', x.step, 'member', x.member, 'people', x.c)), '[]'::jsonb) as j
    from (select t.member, case when t.n < 3 then t.n - 1 when t.n < 5 then 2 when t.n < 8 then 3 when t.n < 15 then 4 else 5 end as step, count(*) as c
      from (select k.visitor, k.member, count(*) as n from here h join kept k on k.visitor = h.visitor where h.d >= v_first group by k.visitor, k.member) t
      group by 1, 2) x
  ),
  used as (select v.section, v.visit_day as d, v.visitor from public.visits v join kept k on k.visitor = v.visitor where v.visit_day >= v_prior),
  trend as (
    select coalesce(jsonb_object_agg(x.section, x.days), '{}'::jsonb) as j
    from (select u.section, jsonb_object_agg(u.d, u.c) as days from (select z.section, z.d, count(*) as c from used z where z.d >= v_first group by z.section, z.d) u group by u.section) x
  ),
  section_before as (
    select coalesce(jsonb_object_agg(x.section, x.c), '{}'::jsonb) as j
    from (select u.section, count(distinct u.visitor) as c from used u where u.d < v_first group by u.section) x
  ),
  topics as (
    select u.section, u.visitor from used u where u.d >= v_first and u.section not in ('home', 'menus', 'account', 'about', 'privacy') group by u.section, u.visitor
  ),
  top_topics as (select t.section, count(*) as c from topics t group by t.section order by 2 desc, 1 limit 8),
  together as ( -- how many people opened both
    select coalesce(jsonb_agg(jsonb_build_object('a', x.a, 'b', x.b, 'people', x.c)), '[]'::jsonb) as j
    from (select a.section as a, b.section as b, count(*) as c from topics a join topics b on b.visitor = a.visitor
      where a.section in (select t.section from top_topics t) and b.section in (select t.section from top_topics t) group by a.section, b.section) x
  ),
  places as (
    select coalesce(jsonb_agg(jsonb_build_object('id', x.region, 'people', x.c, 'members', x.members, 'again', x.again, 'seconds', x.s) order by x.c desc), '[]'::jsonb) as j
    from (select k.region, count(*) as c, count(*) filter (where k.member) as members, count(*) filter (where o.n > 1) as again, coalesce(sum(t.s), 0) as s
      from kept k join (select h.visitor, count(*) as n from here h where h.d >= v_first group by h.visitor) o on o.visitor = k.visitor
      left join (select d.visitor, sum(d.seconds) as s from public.page_days d where d.visit_day >= v_first group by d.visitor) t on t.visitor = k.visitor
      group by k.region) x
  )
  select jsonb_build_object('days', every_day.j, 'spent', spent.j, 'often', often.j, 'trend', trend.j, 'section_before', section_before.j, 'together', together.j, 'places', places.j)
  into v_visits from every_day, spent, often, trend, section_before, together, places;

  -- accounts
  with acts as (
    select p.user_id as uid, (p.updated_at at time zone v_tz)::date as d, 0 as s from public.practice p
    union all select t.user_id, (t.completed_at at time zone v_tz)::date, 0 from public.tests t
    union all select g.user_id, (g.completed_at at time zone v_tz)::date, 0 from public.practice_rounds g
    union all select r.user_id, (r.seen_at at time zone v_tz)::date, 0 from public.recall_seen r
    union all select sd.user_id, sd.day, sd.seconds from public.study_days sd where sd.seconds > 0
  ),
  act_days as (select a.uid, a.d, sum(a.s) as s from acts a group by a.uid, a.d),
  before_days as ( -- the same days of the period before
    select coalesce(jsonb_agg(jsonb_build_object('day', c.d, 'accounts', (select count(*) from auth.users u where (u.created_at at time zone v_tz)::date = c.d - v_n),
      'learners', coalesce(a.c, 0), 'seconds', coalesce(a.s, 0)) order by c.d), '[]'::jsonb) as j
    from (select x::date as d from generate_series(v_first::timestamp, v_today::timestamp, interval '1 day') x) c
    left join (select x.d, count(*) as c, sum(x.s) as s from act_days x group by x.d) a on a.d = c.d - v_n
  ),
  habit as (
    select coalesce(jsonb_agg(jsonb_build_object('id', x.step, 'people', x.c)), '[]'::jsonb) as j
    from (select case when t.n < 3 then t.n - 1 when t.n < 5 then 2 when t.n < 8 then 3 when t.n < 15 then 4 else 5 end as step, count(*) as c
      from (select a.uid, count(*) as n from act_days a where a.d >= v_first group by a.uid) t group by 1) x
  ),
  slipping_rows as ( -- active on 3 days or more in the last 60, and not in the last 7
    select a.uid, max(a.d) as last_day, count(*) as n, sum(a.s) as s from act_days a where a.d > v_today - 60 group by a.uid having count(*) >= 3 and max(a.d) <= v_today - 7
  ),
  slipping as (
    select jsonb_build_object('people', (select count(*) from slipping_rows), 'list', coalesce(jsonb_agg(jsonb_build_object('name', u.raw_user_meta_data ->> 'name', 'email', u.email,
      'last', k.last_day, 'days', k.n, 'seconds', k.s) order by k.n desc, k.last_day desc), '[]'::jsonb)) as j
    from (select * from slipping_rows r order by r.n desc, r.last_day desc limit 100) k join auth.users u on u.id = k.uid
  ),
  tried as (
    select p.user_id as uid, 'pyq' as id from public.practice p group by p.user_id
    union all select t.user_id, 'test' from public.tests t group by t.user_id
    union all select g.user_id, case when g.game like 'daily:%' then 'daily' else 'game' end from public.practice_rounds g group by 1, 2
    union all select r.user_id, 'recall' from public.recall_seen r group by r.user_id
    union all select n.user_id, 'notes' from public.notes_pages n group by n.user_id
    union all select b.user_id, 'saved' from public.bookmarks b group by b.user_id
    union all select n.user_id, 'planner' from public.planner_nodes n group by n.user_id
    union all select m.user_id, 'groups' from public.group_members m group by m.user_id
  ),
  features as (
    select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'people', x.c, 'lately', x.lately) order by x.c desc), '[]'::jsonb) as j
    from (select t.id, count(*) as c, count(*) filter (where u.created_at >= v_since) as lately from tried t join auth.users u on u.id = t.uid group by t.id) x
  ),
  feature_count as (
    select coalesce(jsonb_agg(jsonb_build_object('id', x.n, 'people', x.c)), '[]'::jsonb) as j
    from (select least(coalesce(t.n, 0), 5) as n, count(*) as c from auth.users u left join (select k.uid, count(*) as n from tried k group by k.uid) t on t.uid = u.id group by 1) x
  ),
  scores as ( -- net score as a share of the full marks, a third taken off for each wrong answer, in steps of 10
    select coalesce(jsonb_agg(jsonb_build_object('paper', x.paper, 'id', x.step, 'tests', x.c)), '[]'::jsonb) as j
    from (select t.paper, least(9, greatest(0, floor((t.correct - t.incorrect / 3.0) / t.total * 10)::integer)) as step, count(*) as c
      from public.tests t where t.completed_at >= v_since and t.total >= 10 group by 1, 2) x
  ),
  test_facts as (
    select coalesce(jsonb_agg(jsonb_build_object('id', x.paper, 'tests', x.c, 'tried', x.tried, 'pace', x.pace)), '[]'::jsonb) as j
    from (select t.paper, count(*) as c, round(avg(t.attempted::numeric / t.total) * 100) as tried,
        round(sum(t.elapsed) filter (where t.attempted > 0)::numeric / nullif(sum(t.attempted) filter (where t.elapsed is not null), 0)) as pace
      from public.tests t where t.completed_at >= v_since and t.total >= 10 group by t.paper) x
  ),
  answers as ( -- PYQs of the Prelims GS papers since 2011: how many people chose each option. The page has the answer keys
    select coalesce(jsonb_agg(jsonb_build_array(x.question_id, x.a, x.b, x.c, x.d)), '[]'::jsonb) as j
    from (select p.question_id, count(*) filter (where p.answer = 'a') as a, count(*) filter (where p.answer = 'b') as b, count(*) filter (where p.answer = 'c') as c,
        count(*) filter (where p.answer = 'd') as d
      from public.practice p where p.updated_at >= v_since and p.question_id ~ '^20[12][0-9]-' group by p.question_id order by count(*) desc, 1 limit 2500) x
  ),
  fresh as (select u.* from auth.users u where u.created_at >= v_since),
  told as (select f.id, case when f.raw_user_meta_data ->> 'upscAttempts' ~ '^[0-9]{1,2}$' then least((f.raw_user_meta_data ->> 'upscAttempts')::integer, 4) end as attempts,
    nullif(btrim(f.raw_user_meta_data ->> 'optionalSubject'), '') as subject from fresh f),
  profile as (
    select jsonb_build_object(
      'joined', (select count(*) from fresh),
      'google', (select count(*) from fresh f where f.raw_app_meta_data ->> 'provider' = 'google'),
      'waiting', (select count(*) from fresh f where f.email_confirmed_at is null),
      'attempts', (select coalesce(jsonb_agg(jsonb_build_object('id', x.attempts, 'people', x.c)), '[]'::jsonb) from (select t.attempts, count(*) as c from told t where t.attempts is not null group by t.attempts) x),
      'subjects', (select coalesce(jsonb_agg(jsonb_build_object('id', x.subject, 'people', x.c) order by x.c desc), '[]'::jsonb)
        from (select t.subject, count(*) as c from told t where t.subject is not null group by t.subject order by 2 desc, 1 limit 10) x)) as j
  ),
  stars as (
    select coalesce(jsonb_agg(jsonb_build_object('id', x.star, 'people', x.c)), '[]'::jsonb) as j
    from (select (rv.ratings ->> 'overall')::integer as star, count(*) as c from public.reviews rv where rv.ratings ->> 'overall' ~ '^[1-5]$' group by 1) x
  ),
  study_groups as (
    select jsonb_build_object('groups', (select count(*) from public.study_groups), 'members', (select count(distinct m.user_id) from public.group_members m),
      'posts', (select count(*) from public.group_posts p where p.created_at >= v_since),
      'busy', (select count(distinct p.group_id) from public.group_posts p where p.created_at >= v_since)) as j
  )
  select jsonb_build_object('before', before_days.j, 'habit', habit.j, 'slipping', slipping.j, 'features', features.j, 'feature_count', feature_count.j, 'scores', scores.j,
    'test_facts', test_facts.j, 'answers', answers.j, 'profile', profile.j, 'stars', stars.j, 'groups', study_groups.j)
  into v_people from before_days, habit, slipping, features, feature_count, scores, test_facts, answers, profile, stars, study_groups;

  return v_visits || v_people;
end $$;
revoke all on function public.admin_deep(integer, text, text, text) from public, anon, authenticated;
grant execute on function public.admin_deep(integer, text, text, text) to authenticated;

-- a test of both functions as the owner. If any part is wrong, this stops with an error and nothing is changed.
do $$
declare v_owner uuid := (select a.user_id from public.admins a limit 1); v jsonb;
begin
  if v_owner is null then raise exception 'Run admin.sql first'; end if;
  perform set_config('request.jwt.claim.sub', v_owner::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_owner)::text, true);
  v := public.admin_deep(30);
  if jsonb_array_length(v -> 'days') <> 30 or v -> 'profile' ->> 'joined' is null then raise exception 'the report came back empty'; end if;
  perform public.admin_deep(1, 'guest', 'mobile', 'IN-TG');
  if public.admin_reviews() is null then raise exception 'the reviews came back empty'; end if;
end $$;
select 'Ready: refresh the admin page' as result;
