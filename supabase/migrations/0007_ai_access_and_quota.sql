-- AI answers (the Ask Rocca chat and "Rocca's take") send the user's holdings
-- to an AI provider. That is a BETA EXCEPTION to docs/snaptrade-rules.md,
-- rule 3: SnapTrade's written approval is still pending. Each user turns it on
-- themselves (off by default), and every request counts against a daily limit.

-- 1. The user's switch, on their profile. They read it through the existing
-- select policy and change it only through set_ai_access(), so the table
-- stays closed to writes from the API.
alter table public.profiles
  add column if not exists ai_access boolean not null default false,
  add column if not exists ai_access_changed_at timestamptz;

create or replace function public.set_ai_access(enabled boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  update public.profiles
    set ai_access = enabled, ai_access_changed_at = now()
    where id = uid;
end;
$$;

revoke execute on function public.set_ai_access(boolean) from public, anon;
grant execute on function public.set_ai_access(boolean) to authenticated;

-- 2. Requests per user per day (UTC), for the per-user limit on AI calls.
-- Counts only: no question, no answer, no portfolio data.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  requests integer not null default 0 check (requests >= 0),
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;

-- Nobody reaches the table through the API, not even service_role: only the
-- function below writes to it.
revoke all on table public.ai_usage from anon, authenticated, service_role;

-- Counts one request and says whether it's within the limit. Atomic: two
-- requests at once can't both take the last slot. Called by the Next.js
-- server with the secret key, so the limit comes from the app and a user
-- can't call it with their own.
create or replace function public.consume_ai_quota(
  p_user_id uuid,
  p_daily_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  used integer;
begin
  insert into public.ai_usage as u (user_id, day, requests)
    values (p_user_id, (now() at time zone 'utc')::date, 1)
  on conflict (user_id, day) do update
    set requests = u.requests + 1
    where u.requests < p_daily_limit
  returning requests into used;
  return used is not null;
end;
$$;

revoke execute on function public.consume_ai_quota(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.consume_ai_quota(uuid, integer) to service_role;
