-- Tokens each user's AI answers used, per UTC day and per provider and model,
-- so we can see a user's usage per month and what it costs (each model has its
-- own price). Counts only: no question, no answer, no portfolio data.
--
-- ai_usage (0007) stays the per-day request counter for the limit, counted
-- before each call. Tokens are only known after the answer, so they are
-- recorded here afterwards.

create table if not exists public.ai_token_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  provider text not null check (char_length(provider) between 1 and 40),
  model text not null check (char_length(model) between 1 and 200),
  input_tokens bigint not null default 0 check (input_tokens >= 0),
  output_tokens bigint not null default 0 check (output_tokens >= 0),
  answers integer not null default 0 check (answers >= 0),
  -- Leads with user_id and day, so it serves "this user, this month" too.
  primary key (user_id, day, provider, model)
);

alter table public.ai_token_usage enable row level security;

-- Nobody reaches the table through the API, not even service_role: only the
-- function below writes to it. The owner reads it in the SQL editor.
revoke all on table public.ai_token_usage from anon, authenticated, service_role;

-- Adds one answer's tokens to today's row (UTC) for that provider and model,
-- and returns that row's totals so far. Atomic, so two answers at once both
-- count. Called by the Next.js server with the secret key after the answer,
-- so a user can't write their own.
create or replace function public.record_ai_tokens(
  p_user_id uuid,
  p_provider text,
  p_model text,
  p_input bigint,
  p_output bigint,
  out total_input_tokens bigint,
  out total_output_tokens bigint,
  out total_answers integer
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_input < 0 or p_output < 0 then
    raise exception 'token counts must not be negative' using errcode = '22023';
  end if;
  insert into public.ai_token_usage as u
    (user_id, day, provider, model, input_tokens, output_tokens, answers)
    values (
      p_user_id, (now() at time zone 'utc')::date, p_provider, p_model,
      p_input, p_output, 1
    )
  on conflict (user_id, day, provider, model) do update
    set input_tokens = u.input_tokens + excluded.input_tokens,
        output_tokens = u.output_tokens + excluded.output_tokens,
        answers = u.answers + 1
  returning u.input_tokens, u.output_tokens, u.answers
    into total_input_tokens, total_output_tokens, total_answers;
end;
$$;

revoke execute on function public.record_ai_tokens(uuid, text, text, bigint, bigint)
  from public, anon, authenticated;
grant execute on function public.record_ai_tokens(uuid, text, text, bigint, bigint)
  to service_role;
