-- Brokerage connections (SnapTrade), read-only. See docs/snaptrade-rules.md
-- and docs/decisions/0002. The portfolio itself is never stored: SnapTrade's
-- terms forbid keeping market data, so it's read live on each visit.
--
-- Both tables are reachable only by the Next.js server with the secret key
-- (service_role), and only for what the app does today. Signed-in users and
-- the publishable key get nothing, even if a policy is added by mistake.

-- One SnapTrade user per Rocca user. The secret is encrypted by the app
-- (AES-256-GCM, key in the server env) before it gets here.
create table if not exists public.brokerage_credentials (
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider in ('snaptrade')),
  -- A random UUID we generate: our own user id never goes to SnapTrade.
  provider_user_id text not null
    check (char_length(provider_user_id) between 1 and 255),
  encrypted_secret text not null
    check (char_length(encrypted_secret) between 1 and 1024),
  created_at timestamptz not null default now(),
  primary key (user_id, provider),
  unique (provider, provider_user_id)
);

alter table public.brokerage_credentials enable row level security;

-- Supabase grants every table in `public` to anon, authenticated and
-- service_role by default. Start from nothing. The app only reads and
-- inserts; rotating or deleting a credential is done by the owner (see the
-- runbooks in docs/snaptrade-rules.md) until code needs it.
revoke all on table public.brokerage_credentials
  from anon, authenticated, service_role;
grant select, insert on table public.brokerage_credentials to service_role;

-- Evidence that the user accepted SnapTrade's End User Terms (required by
-- their Developer Terms). Append-only: the app can add a row, never change
-- or remove one. Rows go away only with the user's account (cascade).
create table if not exists public.brokerage_consents (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider in ('snaptrade')),
  terms_version text not null check (char_length(terms_version) between 1 and 32),
  accepted_at timestamptz not null default now()
);

create index if not exists brokerage_consents_user_terms_idx
  on public.brokerage_consents (user_id, provider, terms_version);

alter table public.brokerage_consents enable row level security;

revoke all on table public.brokerage_consents
  from anon, authenticated, service_role;
grant select, insert on table public.brokerage_consents to service_role;
