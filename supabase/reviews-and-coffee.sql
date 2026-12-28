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
