-- Events SnapTrade sends to our webhook (docs/decisions/0003). They only say
-- *that* something changed for a user (a connection was added, deleted or
-- broke; holdings were synced), so an open dashboard knows to refresh. They
-- hold ids and timestamps only: no prices, values or positions, which
-- SnapTrade's terms forbid storing.
create table if not exists public.brokerage_webhook_events (
  -- SnapTrade's id for the notification: a retry reuses it, so it's the
  -- idempotency key.
  webhook_id text primary key check (char_length(webhook_id) between 1 and 255),
  provider text not null check (provider in ('snaptrade')),
  event_type text not null check (char_length(event_type) between 1 and 64),
  -- Only events for users we know are stored, so this is never null.
  user_id uuid not null references auth.users (id) on delete cascade,
  connection_id text check (char_length(connection_id) <= 255),
  account_id text check (char_length(account_id) <= 255),
  occurred_at timestamptz not null,
  received_at timestamptz not null default now()
);

-- The dashboard asks for a user's latest event; pruning drops old ones.
create index if not exists brokerage_webhook_events_user_received_idx
  on public.brokerage_webhook_events (user_id, received_at desc);

alter table public.brokerage_webhook_events enable row level security;

-- Only the server, with the secret key. It inserts events, reads the latest,
-- and deletes old ones (they only matter for a few days: long enough to spot
-- SnapTrade's retries). Never updated.
revoke all on table public.brokerage_webhook_events
  from anon, authenticated, service_role;
grant select, insert, delete on table public.brokerage_webhook_events
  to service_role;
