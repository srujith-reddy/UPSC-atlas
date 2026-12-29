-- Open mocks across India: signed-in people send the details through a form, the owner approves each one, and only then does
-- everyone see it. Run it once, after admin.sql; it is safe to run again, keeps every mock
-- already sent, and changes nothing else. December 2026: one mock can have several dates, and the form asks if it
-- is free or paid (run the whole file again for that, whichever version was run before).
create table if not exists public.open_mocks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'waiting' check (status in ('waiting', 'approved', 'refused')),
  institute text not null check (char_length(institute) between 2 and 80),
  mock_date date not null,
  gs boolean not null,
  gs_start time,
  gs_end time,
  csat boolean not null,
  csat_start time,
  csat_end time,
  mode text not null check (mode in ('online', 'offline', 'both')),
  places text[] not null default '{}' check (cardinality(places) <= 40),
  link text check (char_length(link) <= 300 and link ~ '^https://[^[:space:]<>"]+$'),
  info text check (char_length(info) <= 600),
  check (gs or csat),
  check ((mode = 'online') = (cardinality(places) = 0)),
  check ((gs_start is null) = (gs_end is null) and (gs_start is null or (gs and gs_end > gs_start))),
  check ((csat_start is null) = (csat_end is null) and (csat_start is null or (csat and csat_end > csat_start)))
);
-- every date the mock is held on, in order, at the same timings; mock_date stays the first of them
alter table public.open_mocks add column if not exists dates date[];
update public.open_mocks set dates = array[mock_date] where dates is null;
alter table public.open_mocks alter column dates set not null;
alter table public.open_mocks drop constraint if exists open_mocks_dates_check;
alter table public.open_mocks add constraint open_mocks_dates_check check (cardinality(dates) between 1 and 12 and dates[1] = mock_date);
-- the price in rupees: 0 is free, null is a mock sent before the form asked
alter table public.open_mocks add column if not exists price integer;
alter table public.open_mocks drop constraint if exists open_mocks_price_check;
alter table public.open_mocks add constraint open_mocks_price_check check (price between 0 and 50000);
create index if not exists open_mocks_date_idx on public.open_mocks (status, mock_date);
create index if not exists open_mocks_user_idx on public.open_mocks (user_id);
-- nobody reads or writes the table directly: only the functions below do, and they check who is asking
alter table public.open_mocks enable row level security;
revoke all on public.open_mocks from anon, authenticated;

create or replace function public.open_mock_json(m public.open_mocks)
returns jsonb language sql stable set search_path = ''
as $$
  -- the dates still to come; date is the next of them
  select jsonb_build_object('id', m.id, 'status', m.status, 'institute', m.institute, 'date', coalesce(k.dates[1], m.mock_date), 'dates', to_jsonb(coalesce(k.dates, m.dates)), 'gs', m.gs, 'csat', m.csat,
    'gs_start', to_char(m.gs_start, 'HH24:MI'), 'gs_end', to_char(m.gs_end, 'HH24:MI'), 'csat_start', to_char(m.csat_start, 'HH24:MI'), 'csat_end', to_char(m.csat_end, 'HH24:MI'),
    'mode', m.mode, 'places', to_jsonb(m.places), 'link', m.link, 'info', m.info, 'price', m.price)
  from (select array_agg(d order by d) as dates from unnest(m.dates) as d where d >= (now() at time zone 'Asia/Kolkata')::date) k
$$;
revoke all on function public.open_mock_json(public.open_mocks) from public, anon, authenticated;

-- what everyone sees: approved mocks from today on, without who sent them; and what the person themself has sent
create or replace function public.open_mocks_list()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'mocks', (select coalesce(jsonb_agg(j.mock order by j.mock ->> 'date', j.mock ->> 'institute'), '[]'::jsonb) from public.open_mocks m, lateral (select public.open_mock_json(m) as mock) j
      where m.status = 'approved' and m.dates[cardinality(m.dates)] >= (now() at time zone 'Asia/Kolkata')::date),
    'mine', (select coalesce(jsonb_agg(public.open_mock_json(m) order by m.mock_date), '[]'::jsonb) from public.open_mocks m
      where m.user_id = (select auth.uid()) and m.dates[cardinality(m.dates)] >= (now() at time zone 'Asia/Kolkata')::date))
$$;
revoke all on function public.open_mocks_list() from public, anon, authenticated;
grant execute on function public.open_mocks_list() to anon, authenticated;

-- the earlier forms of this function; with two of them, the database could not tell which one is meant
drop function if exists public.open_mock_add(text, date, boolean, boolean, text, time, time, time, time, text[], text, text);
drop function if exists public.open_mock_add(text, date, boolean, boolean, text, time, time, time, time, text[], text, text, date[]);
-- p_price: 0 is free. p_dates: all dates when there are several; else p_date alone
create or replace function public.open_mock_add(p_institute text, p_date date, p_gs boolean, p_csat boolean, p_mode text,
  p_gs_start time default null, p_gs_end time default null, p_csat_start time default null, p_csat_end time default null,
  p_places text[] default '{}', p_link text default null, p_info text default null, p_dates date[] default null, p_price integer default null)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_owner boolean;
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_institute text := btrim(regexp_replace(coalesce(p_institute, ''), '\s+', ' ', 'g'));
  v_info text := nullif(btrim(coalesce(p_info, '')), '');
  v_link text := nullif(btrim(coalesce(p_link, '')), '');
  v_places text[];
  v_dates date[];
  v_bad constant text := '(https?:|www\.|t\.me|wa\.me|[6-9][0-9]{4}[ -]?[0-9]{5}|[<>])'; -- links, mobile numbers and code
begin
  if v_user is null then raise exception 'NOT_SIGNED_IN'; end if;
  v_owner := exists (select 1 from public.admins a where a.user_id = v_user);
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 7)); -- two quick clicks count one after the other

  if char_length(v_institute) not between 2 and 80 or v_institute !~ '[[:alpha:]]' or v_institute ~* v_bad then raise exception 'BAD_INSTITUTE'; end if;
  if cardinality(p_dates) > 100 then raise exception 'BAD_DATES'; end if;
  select array_agg(distinct d order by d) into v_dates from unnest(case when cardinality(p_dates) > 0 then p_dates else array[p_date] end) as d;
  if array_position(v_dates, null) is not null or v_dates[1] < v_today or v_dates[cardinality(v_dates)] > v_today + 400 then raise exception 'BAD_DATE'; end if;
  if cardinality(v_dates) > 12 then raise exception 'BAD_DATES'; end if;
  if not (coalesce(p_gs, false) or coalesce(p_csat, false)) then raise exception 'NO_PAPER'; end if;
  if p_mode is null or p_mode not in ('online', 'offline', 'both') then raise exception 'BAD_MODE'; end if;
  if (p_gs and ((p_gs_start is null) <> (p_gs_end is null) or p_gs_end <= p_gs_start)) or (p_csat and ((p_csat_start is null) <> (p_csat_end is null) or p_csat_end <= p_csat_start)) then
    raise exception 'BAD_TIME';
  end if;
  if p_mode <> 'online' and ((p_gs and p_gs_start is null) or (p_csat and p_csat_start is null)) then raise exception 'NEED_TIME'; end if;

  if p_mode = 'online' then v_places := '{}';
  else
    select coalesce(array_agg(k.name order by k.at), '{}') into v_places
    from (select min(x.n) as at, (array_agg(btrim(regexp_replace(x.name, '\s+', ' ', 'g')) order by x.n))[1] as name
      from unnest(coalesce(p_places, '{}')) with ordinality as x(name, n) where btrim(x.name) <> '' group by lower(btrim(regexp_replace(x.name, '\s+', ' ', 'g')))) k;
    if cardinality(v_places) = 0 or cardinality(v_places) > 40
      or exists (select 1 from unnest(v_places) as y(name) where char_length(y.name) not between 2 and 60 or y.name !~ '[[:alpha:]]' or y.name ~* v_bad) then raise exception 'BAD_PLACES'; end if;
  end if;
  if p_price not between 0 and 50000 then raise exception 'BAD_PRICE'; end if;
  if v_link is not null and (char_length(v_link) > 300 or v_link !~ '^https://[^[:space:]<>"/]+\.[^[:space:]<>"]+$') then raise exception 'BAD_LINK'; end if;
  if v_info is not null and (char_length(v_info) > 600 or v_info ~* v_bad) then raise exception 'BAD_INFO'; end if;

  if exists (select 1 from public.open_mocks m where lower(m.institute) = lower(v_institute) and m.dates && v_dates and (m.status = 'approved' or (m.status = 'waiting' and m.user_id = v_user))) then
    raise exception 'ALREADY_THERE';
  end if;
  if not v_owner and (select count(*) from public.open_mocks m where m.user_id = v_user and m.created_at > now() - interval '1 day') >= 5 then raise exception 'DAY_LIMIT'; end if;

  insert into public.open_mocks (user_id, status, institute, mock_date, dates, gs, gs_start, gs_end, csat, csat_start, csat_end, mode, places, link, info, price)
  values (v_user, case when v_owner then 'approved' else 'waiting' end, v_institute, v_dates[1], v_dates,
    coalesce(p_gs, false), case when p_gs then p_gs_start end, case when p_gs then p_gs_end end,
    coalesce(p_csat, false), case when p_csat then p_csat_start end, case when p_csat then p_csat_end end, p_mode, v_places, v_link, v_info, p_price);
  return case when v_owner then 'approved' else 'waiting' end;
end $$;
revoke all on function public.open_mock_add(text, date, boolean, boolean, text, time, time, time, time, text[], text, text, date[], integer) from public, anon, authenticated;
grant execute on function public.open_mock_add(text, date, boolean, boolean, text, time, time, time, time, text[], text, text, date[], integer) to authenticated;

-- the owner's page: what waits, and what is showing
create or replace function public.admin_open_mocks()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  return (select coalesce(jsonb_agg(public.open_mock_json(m) || jsonb_build_object('at', m.created_at, 'name', u.raw_user_meta_data ->> 'name', 'email', u.email) order by m.mock_date, m.created_at), '[]'::jsonb)
    from public.open_mocks m left join auth.users u on u.id = m.user_id
    where m.status in ('waiting', 'approved') and m.dates[cardinality(m.dates)] >= (now() at time zone 'Asia/Kolkata')::date);
end $$;
revoke all on function public.admin_open_mocks() from public, anon, authenticated;
grant execute on function public.admin_open_mocks() to authenticated;

create or replace function public.admin_open_mock_set(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  if p_status is null or p_status not in ('approved', 'refused') then raise exception 'BAD_STATUS'; end if;
  update public.open_mocks m set status = p_status where m.id = p_id;
end $$;
revoke all on function public.admin_open_mock_set(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_open_mock_set(uuid, text) to authenticated;

-- a test as the owner. The test mock is taken away again; if any part is wrong, this stops with an error and nothing is changed.
do $$
declare v_owner uuid := (select a.user_id from public.admins a limit 1); v_day date := (now() at time zone 'Asia/Kolkata')::date + 390;
begin
  if v_owner is null then raise exception 'Run admin.sql first'; end if;
  perform set_config('request.jwt.claim.sub', v_owner::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_owner)::text, true);
  begin
    perform public.open_mock_add('Test of the form', v_day, true, true, 'both', '09:30', '11:30', '14:30', '16:30', array['Delhi', ' delhi ', 'Hyderabad'], 'https://example.com/open-mock', 'Bring a pen.');
    if public.open_mocks_list() -> 'mocks' @> '[{"institute": "Test of the form", "gs_start": "09:30", "places": ["Delhi", "Hyderabad"]}]' is not true then raise exception 'the test mock is not in the list'; end if;
    perform public.open_mock_add('Test of dates', v_day, true, false, 'online', p_dates => array[v_day + 7, v_day, v_day + 7], p_price => 99);
    if public.open_mocks_list() -> 'mocks' @> jsonb_build_array(jsonb_build_object('institute', 'Test of dates', 'price', 99, 'date', v_day, 'dates', jsonb_build_array(v_day, v_day + 7))) is not true then raise exception 'the mock with two dates is not in the list'; end if;
    if jsonb_array_length(public.admin_open_mocks()) = 0 then raise exception 'the owner''s list is empty'; end if;
    raise exception 'undo the test';
  exception when others then
    if sqlerrm <> 'undo the test' then raise; end if;
  end;
  begin
    perform public.open_mock_add('Test of the form', v_day, true, false, 'online', null, null, null, null, '{}', null, 'Call 98765 43210 now');
    raise exception 'a phone number was let through';
  exception when others then
    if sqlerrm <> 'BAD_INFO' then raise; end if;
  end;
end $$;
select 'Ready: open mocks can be sent and approved' as result;
