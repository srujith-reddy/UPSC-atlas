-- The list of supporters on /support. Someone who has paid by UPI says so with a name and how it may be shown; the owner
-- finds the payment and approves it in the admin page, and only then does it show. Amounts are never shown to others.
-- Run it once in the Supabase SQL Editor, after admin.sql; it is safe to run again and keeps everything already sent.
create table if not exists public.supporters (
  id uuid primary key default gen_random_uuid(), -- the browser that sent it keeps this, and can take the entry away with it
  created_at timestamptz not null default now(),
  visitor uuid not null, -- a random number kept in the browser, used only to stop many entries at once
  status text not null default 'waiting' check (status in ('waiting', 'approved')),
  show text not null check (show in ('full', 'first', 'hidden')),
  name text check (char_length(name) between 2 and 60),
  amount integer check (amount between 1 and 100000),
  check (show = 'hidden' or name is not null)
);
create index if not exists supporters_status_idx on public.supporters (status, created_at desc);
-- nobody reads or writes the table directly: only the functions below do
alter table public.supporters enable row level security;
revoke all on public.supporters from anon, authenticated;

-- what everyone sees: the name as the person chose (null when hidden) and the month. No amount, no day, no id.
create or replace function public.supporters_list()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', case s.show when 'full' then s.name when 'first' then split_part(s.name, ' ', 1) end,
    'month', to_char(s.created_at at time zone 'Asia/Kolkata', 'YYYY-MM')) order by s.created_at desc), '[]'::jsonb)
  from (select * from public.supporters k where k.status = 'approved' order by k.created_at desc limit 300) s
$$;
revoke all on function public.supporters_list() from public, anon, authenticated;
grant execute on function public.supporters_list() to anon, authenticated;

create or replace function public.supporter_add(p_visitor uuid, p_show text, p_name text default null, p_amount integer default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_name text := nullif(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), '');
  v_id uuid;
begin
  if p_visitor is null then raise exception 'BAD_VISITOR'; end if;
  if p_show is null or p_show not in ('full', 'first', 'hidden') then raise exception 'BAD_SHOW'; end if;
  if v_name is null and p_show <> 'hidden' then raise exception 'NEED_NAME'; end if;
  if v_name is not null and (char_length(v_name) not between 2 and 60 or v_name !~ '[[:alpha:]]' or v_name ~* '(https?:|www\.|t\.me|wa\.me|@|[0-9]{4}|[<>])') then raise exception 'BAD_NAME'; end if;
  if p_amount is not null and p_amount not between 1 and 100000 then raise exception 'BAD_AMOUNT'; end if;
  perform pg_advisory_xact_lock(7340021); -- two quick clicks count one after the other
  if (select count(*) from public.supporters s where s.visitor = p_visitor and s.created_at > now() - interval '1 day') >= 3
    or (select count(*) from public.supporters s where s.status = 'waiting') >= 500 then raise exception 'DAY_LIMIT'; end if;
  insert into public.supporters (visitor, show, name, amount) values (p_visitor, p_show, v_name, p_amount) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.supporter_add(uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.supporter_add(uuid, text, text, integer) to anon, authenticated;

-- the person changes their mind: the same browser takes the entry away for good
create or replace function public.supporter_remove(p_id uuid, p_visitor uuid)
returns void language sql security definer set search_path = ''
as $$ delete from public.supporters s where s.id = p_id and s.visitor = p_visitor $$;
revoke all on function public.supporter_remove(uuid, uuid) from public, anon, authenticated;
grant execute on function public.supporter_remove(uuid, uuid) to anon, authenticated;

-- the owner's page
create or replace function public.admin_supporters()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'at', s.created_at, 'status', s.status, 'show', s.show, 'name', s.name, 'amount', s.amount) order by s.created_at desc), '[]'::jsonb) from public.supporters s);
end $$;
revoke all on function public.admin_supporters() from public, anon, authenticated;
grant execute on function public.admin_supporters() to authenticated;

-- true puts an entry on the page; false deletes it
create or replace function public.admin_supporter_set(p_id uuid, p_keep boolean)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  if p_keep is null then raise exception 'BAD_STATUS'; end if;
  if p_keep then update public.supporters s set status = 'approved' where s.id = p_id;
  else delete from public.supporters s where s.id = p_id; end if;
end $$;
revoke all on function public.admin_supporter_set(uuid, boolean) from public, anon, authenticated;
grant execute on function public.admin_supporter_set(uuid, boolean) to authenticated;

-- a test as the owner. The test entries are taken away again; if any part is wrong, this stops with an error and nothing is changed.
do $$
declare v_owner uuid := (select a.user_id from public.admins a limit 1); v_me uuid := gen_random_uuid(); v_a uuid; v_b uuid; v_c uuid; v_list jsonb;
begin
  if v_owner is null then raise exception 'Run admin.sql first'; end if;
  perform set_config('request.jwt.claim.sub', v_owner::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_owner)::text, true);
  begin
    v_a := public.supporter_add(v_me, 'first', ' Test   Person ', 49);
    v_b := public.supporter_add(v_me, 'hidden', 'Hidden Tester', 99);
    v_c := public.supporter_add(v_me, 'full', 'Not Approved');
    perform public.admin_supporter_set(v_a, true);
    perform public.admin_supporter_set(v_b, true);
    v_list := public.supporters_list();
    if v_list::text not like '%"Test"%' then raise exception 'the first name is not in the list'; end if;
    if v_list::text ~ 'Person|Hidden|Not Approved|amount|99' then raise exception 'the list shows something private'; end if;
    perform public.supporter_remove(v_a, gen_random_uuid());
    if not exists (select 1 from public.supporters s where s.id = v_a) then raise exception 'a stranger could remove an entry'; end if;
    perform public.supporter_remove(v_a, v_me);
    if exists (select 1 from public.supporters s where s.id = v_a) then raise exception 'the entry was not removed'; end if;
    raise exception 'undo the test';
  exception when others then
    if sqlerrm <> 'undo the test' then raise; end if;
  end;
  begin
    perform public.supporter_add(v_me, 'full', 'Call 98765 43210');
    raise exception 'a phone number was let through';
  exception when others then
    if sqlerrm <> 'BAD_NAME' then raise; end if;
  end;
end $$;
select 'Ready: supporters can add themselves and you can approve them' as result;
