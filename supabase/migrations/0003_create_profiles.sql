-- One profile per signed-in user: the display name today; username and
-- preferences later. Created by a trigger when the auth user is created.
-- The Next.js server reads it with the user's own JWT, so RLS applies on top
-- of the app's checks.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) between 1 and 120),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Supabase grants every table in `public` to anon and authenticated by
-- default. Start from nothing and open only what's needed: signed-in users
-- may read, nobody writes through the API (the trigger and service role do).
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;

-- Each user reads only their own row. `(select auth.uid())` runs once per
-- query instead of once per row.
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- Creates the profile on sign-up (email or Google). The name comes from the
-- sign-up form (`full_name`) or from Google (`name`). It's user-supplied and
-- display-only: never use it for authorization.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  display_name text := nullif(
    btrim(
      coalesce(
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'name',
        ''
      )
    ),
    ''
  );
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(display_name, 120));
  return new;
end;
$$;

-- Functions in `public` are callable through the API by default. This one
-- only makes sense as a trigger, and it runs as its owner.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
