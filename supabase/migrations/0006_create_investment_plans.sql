-- The plan the Rocca engine follows when it proposes trades: the user's risk
-- profile, target mix and rules. The user types it in, so keeping it is fine.
-- SnapTrade's market data rule (docs/snaptrade-rules.md, rule 2) covers
-- positions and prices, and those are never stored. Neither are proposals.
--
-- The Next.js server reads and writes it with the user's own JWT
-- (publishable key + cookies), so RLS is the second check after the app's.

-- Targets: {"S&P 500": 0.6, "NVDA": 0.2}. Fractions above 0 and at most 1,
-- adding up to at most 1 (the rest stays in cash), at most 20 of them.
create or replace function public.investment_plan_targets_valid(targets jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(targets) = 'object'
    and (select count(*) from jsonb_each(targets)) <= 20
    and coalesce((
      select bool_and(
        char_length(key) between 1 and 40
        and case
          when jsonb_typeof(value) = 'number'
            then (value::numeric) > 0 and (value::numeric) <= 1
          else false
        end
      )
      from jsonb_each(targets)
    ), true)
    and coalesce((
      select sum(value::numeric)
      from jsonb_each(targets)
      where jsonb_typeof(value) = 'number'
    ), 0) <= 1.0001
$$;

-- Postgres checks EXECUTE on a function in a check constraint as the role
-- that writes the row, so the roles that write plans keep it. It reads no
-- data, so that exposes nothing.
revoke execute on function public.investment_plan_targets_valid(jsonb)
  from public, anon;
grant execute on function public.investment_plan_targets_valid(jsonb)
  to authenticated, service_role;

create table if not exists public.investment_plans (
  user_id uuid primary key references auth.users (id) on delete cascade,
  risk_profile text not null default 'moderate'
    check (risk_profile in ('conservative', 'moderate', 'aggressive')),
  -- 'model': the engine picks the mix for the risk profile.
  -- 'targets': the user's own mix drives it.
  mode text not null default 'model' check (mode in ('model', 'targets')),
  targets jsonb not null default '{}'::jsonb
    check (public.investment_plan_targets_valid(targets)),
  -- What to do with holdings that aren't in the targets.
  untargeted_holdings text not null default 'sell'
    check (untargeted_holdings in ('sell', 'keep')),
  -- Cap for any single holding, as a fraction. Null: the engine's 25%.
  max_weight numeric(4, 3) check (max_weight > 0 and max_weight <= 1),
  -- Tickers never to trade.
  locked text[] not null default '{}'
    check (cardinality(locked) <= 50),
  updated_at timestamptz not null default now()
);

alter table public.investment_plans enable row level security;

-- Supabase grants every table in `public` to anon and authenticated by
-- default. Start from nothing and open only what the app does: a signed-in
-- user reads, creates and edits their own plan. Nobody deletes it through
-- the API; it goes with the account (cascade).
revoke all on table public.investment_plans from anon, authenticated;
grant select, insert, update on table public.investment_plans to authenticated;
grant select, insert, update, delete on table public.investment_plans to service_role;

create policy investment_plans_select_own
  on public.investment_plans
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy investment_plans_insert_own
  on public.investment_plans
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy investment_plans_update_own
  on public.investment_plans
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
