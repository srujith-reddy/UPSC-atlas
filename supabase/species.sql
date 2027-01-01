-- Species people add for everyone: signed-in people send a name, a description and a small photo; the owner approves each
-- one in the admin page, and only then does everyone see it. Run it once, after admin.sql; it is safe to run again,
-- keeps everything already sent, and changes nothing else. (Species people keep for themselves are in notes_pages.)
create table if not exists public.species_shared (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'waiting' check (status in ('waiting', 'approved', 'refused')),
  name text not null check (char_length(name) between 2 and 80),
  body text not null check (char_length(body) between 10 and 1500),
  -- a picture of at most 10 KB, written as text
  photo text check (char_length(photo) <= 14000 and photo ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$')
);
create index if not exists species_shared_status_idx on public.species_shared (status, created_at);
create index if not exists species_shared_user_idx on public.species_shared (user_id);
-- nobody reads or writes the table directly: only the functions below do, and they check who is asking
alter table public.species_shared enable row level security;
revoke all on public.species_shared from anon, authenticated;

-- what everyone sees: approved ones without who sent them and without the pictures (asked for separately, a few at a time);
-- and what became of the ones the person themself has sent
create or replace function public.species_list()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'shared', (select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'text', k.body, 'photo', k.photo is not null) order by k.created_at desc), '[]'::jsonb)
      from (select s.id, s.name, s.body, s.photo, s.created_at from public.species_shared s where s.status = 'approved' order by s.created_at desc limit 400) k),
    'mine', (select coalesce(jsonb_object_agg(s.id, s.status), '{}'::jsonb) from public.species_shared s where s.user_id = (select auth.uid())))
$$;
revoke all on function public.species_list() from public, anon, authenticated;
grant execute on function public.species_list() to anon, authenticated;

create or replace function public.species_photos(p_ids uuid[])
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_object_agg(k.id, k.photo), '{}'::jsonb)
  from (select s.id, s.photo from public.species_shared s where s.id = any (p_ids) and s.status = 'approved' and s.photo is not null limit 24) k
$$;
revoke all on function public.species_photos(uuid[]) from public, anon, authenticated;
grant execute on function public.species_photos(uuid[]) to anon, authenticated;

create or replace function public.species_add(p_name text, p_text text, p_photo text default null)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_owner boolean;
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  v_text text := btrim(coalesce(p_text, ''));
  v_id uuid;
  v_status text;
  v_bad constant text := '(https?:|www\.|t\.me|wa\.me|[6-9][0-9]{4}[ -]?[0-9]{5}|[<>])'; -- links, mobile numbers and code
begin
  if v_user is null then raise exception 'NOT_SIGNED_IN'; end if;
  v_owner := exists (select 1 from public.admins a where a.user_id = v_user);
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 11)); -- two quick clicks count one after the other
  if char_length(v_name) not between 2 and 80 or v_name !~ '[[:alpha:]]' or v_name ~* v_bad then raise exception 'BAD_NAME'; end if;
  if char_length(v_text) not between 10 and 1500 or v_text ~* v_bad then raise exception 'BAD_TEXT'; end if;
  if p_photo is not null and (char_length(p_photo) > 14000 or p_photo !~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$') then raise exception 'BAD_PHOTO'; end if;
  if exists (select 1 from public.species_shared s where lower(s.name) = lower(v_name) and (s.status = 'approved' or (s.status = 'waiting' and s.user_id = v_user))) then raise exception 'ALREADY_THERE'; end if;
  if not v_owner and (select count(*) from public.species_shared s where s.user_id = v_user and s.created_at > now() - interval '1 day') >= 5 then raise exception 'DAY_LIMIT'; end if;
  v_status := case when v_owner then 'approved' else 'waiting' end;
  insert into public.species_shared (user_id, status, name, body, photo) values (v_user, v_status, v_name, v_text, p_photo) returning id into v_id;
  return jsonb_build_object('id', v_id, 'status', v_status);
end $$;
revoke all on function public.species_add(text, text, text) from public, anon, authenticated;
grant execute on function public.species_add(text, text, text) to authenticated;

-- the owner's page: what waits, and what is showing
create or replace function public.admin_species()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'status', k.status, 'name', k.name, 'text', k.body, 'photo', k.photo, 'at', k.created_at, 'by', k.by_name, 'email', k.email) order by k.created_at desc), '[]'::jsonb)
    from (select s.*, u.raw_user_meta_data ->> 'name' as by_name, u.email from public.species_shared s left join auth.users u on u.id = s.user_id
      where s.status in ('waiting', 'approved') order by (s.status = 'waiting') desc, s.created_at desc limit 200) k);
end $$;
revoke all on function public.admin_species() from public, anon, authenticated;
grant execute on function public.admin_species() to authenticated;

create or replace function public.admin_species_set(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  if p_status is null or p_status not in ('approved', 'refused') then raise exception 'BAD_STATUS'; end if;
  update public.species_shared s set status = p_status where s.id = p_id;
end $$;
revoke all on function public.admin_species_set(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_species_set(uuid, text) to authenticated;

-- a test as the owner. The test species is taken away again; if any part is wrong, this stops with an error and nothing is changed.
do $$
declare v_owner uuid := (select a.user_id from public.admins a limit 1); v_new jsonb; v_id uuid;
begin
  if v_owner is null then raise exception 'Run admin.sql first'; end if;
  perform set_config('request.jwt.claim.sub', v_owner::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_owner)::text, true);
  begin
    v_new := public.species_add('Test of the form', 'A species that is only a test.', 'data:image/webp;base64,AAAA');
    v_id := (v_new ->> 'id')::uuid;
    if not exists (select 1 from jsonb_array_elements(public.species_list() -> 'shared') e where e ->> 'id' = v_id::text) then raise exception 'the test species is not in the list'; end if;
    if public.species_photos(array[v_id]) ->> v_id::text is distinct from 'data:image/webp;base64,AAAA' then raise exception 'the test photo is missing'; end if;
    perform public.admin_species_set(v_id, 'refused');
    if exists (select 1 from jsonb_array_elements(public.species_list() -> 'shared') e where e ->> 'id' = v_id::text) then raise exception 'a refused species still shows'; end if;
    if public.species_list() -> 'mine' ->> v_id::text is distinct from 'refused' then raise exception 'the sender cannot see what happened'; end if;
    if jsonb_typeof(public.admin_species()) <> 'array' then raise exception 'the owner''s list is wrong'; end if;
    raise exception 'undo the test';
  exception when others then
    if sqlerrm <> 'undo the test' then raise; end if;
  end;
  begin
    perform public.species_add('Test of the form', 'Call 98765 43210 now for notes');
    raise exception 'a phone number was let through';
  exception when others then
    if sqlerrm <> 'BAD_TEXT' then raise; end if;
  end;
end $$;
select 'Ready: people can send species and you can approve them' as result;
