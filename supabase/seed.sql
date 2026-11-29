-- Local seed, applied by `supabase db reset` after the migrations. It never
-- reaches production: `pnpm db:migrate:prod` runs `supabase db push` without
-- `--include-seed`.
--
-- Fake data only. Never put real signups (personal data) here.

-- The shared dev account, already confirmed, so a reset doesn't mean signing
-- up again: dev@rocca.local / password123. The 0003 trigger creates its
-- profile.
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  -- Supabase Auth reads these as strings and fails the sign-in on NULL.
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000001',
  'authenticated',
  'authenticated',
  'dev@rocca.local',
  extensions.crypt('password123', extensions.gen_salt('bf')),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Dev User"}',
  now(),
  now(),
  '',
  '',
  '',
  ''
) on conflict (id) do nothing;

-- Email sign-in looks the user up through their identity.
insert into auth.identities (
  provider_id,
  user_id,
  identity_data,
  provider,
  created_at,
  updated_at
) values (
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000001',
  '{"sub": "00000000-0000-4000-8000-000000000001", "email": "dev@rocca.local", "email_verified": true}',
  'email',
  now(),
  now()
) on conflict (provider_id, provider) do nothing;
