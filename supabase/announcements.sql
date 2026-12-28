-- Announcements behind the bell in the top bar. Everyone can read them; only the owner can write or remove one (/adminassrujith).
-- Run it once, after admin.sql; it is safe to run again and changes nothing else.
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 2 and 80),
  body text check (char_length(body) <= 500),
  link text check (char_length(link) <= 300 and link ~ '^(https://[^[:space:]<>"]+|/[^/[:space:]<>"][^[:space:]<>"]*)$')
);
create index if not exists announcements_created_idx on public.announcements (created_at desc);
alter table public.announcements enable row level security;
revoke all on public.announcements from anon, authenticated;

create or replace function public.announcements_list()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'at', a.created_at, 'title', a.title, 'body', a.body, 'link', a.link) order by a.created_at desc), '[]'::jsonb)
  from (select * from public.announcements n order by n.created_at desc limit 10) a
$$;
revoke all on function public.announcements_list() from public, anon, authenticated;
grant execute on function public.announcements_list() to anon, authenticated;

create or replace function public.admin_announce(p_title text, p_body text default null, p_link text default null)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  insert into public.announcements (title, body, link) values (btrim(p_title), nullif(btrim(coalesce(p_body, '')), ''), nullif(btrim(coalesce(p_link, '')), ''));
end $$;
revoke all on function public.admin_announce(text, text, text) from public, anon, authenticated;
grant execute on function public.admin_announce(text, text, text) to authenticated;

create or replace function public.admin_announcement_remove(p_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then raise exception 'NOT_ADMIN'; end if;
  delete from public.announcements a where a.id = p_id;
end $$;
revoke all on function public.admin_announcement_remove(uuid) from public, anon, authenticated;
grant execute on function public.admin_announcement_remove(uuid) to authenticated;

-- a test as the owner. The test announcement is taken away again; if any part is wrong, this stops with an error and nothing is changed.
do $$
declare v_owner uuid := (select a.user_id from public.admins a limit 1);
begin
  if v_owner is null then raise exception 'Run admin.sql first'; end if;
  perform set_config('request.jwt.claim.sub', v_owner::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_owner)::text, true);
  begin
    perform public.admin_announce('Test of the bell', 'Only a test.', '/prelims/open-mocks');
    if public.announcements_list() @> '[{"title": "Test of the bell", "link": "/prelims/open-mocks"}]' is not true then raise exception 'the test announcement is not in the list'; end if;
    perform public.admin_announcement_remove((select a.id from public.announcements a where a.title = 'Test of the bell' limit 1));
    raise exception 'undo the test';
  exception when others then
    if sqlerrm <> 'undo the test' then raise; end if;
  end;
end $$;
-- the first announcement; it is added only while there are none
insert into public.announcements (title, body, link)
select 'New: Open mocks across India',
  'Find Prelims open mocks held by institutes: dates, GS and CSAT timings, online or offline, and the cities. Know of one? Add it, and it will show after a quick check.',
  '/prelims/open-mocks'
where not exists (select 1 from public.announcements);
select 'Ready: write announcements on the admin page' as result;
