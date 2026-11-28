# 0001: Authentication with Supabase Auth

- Status: accepted
- Date: 2026-11-28

## Context

Rocca is moving from simulated pages (`/demo`, `/preview`) to real accounts. Later features (brokerage connections via SnapTrade, orders, AI) need a user identity that the database can enforce, not only the app. The first version needs email + password and Google sign-in, email confirmation and password reset.

The app already runs on Supabase Postgres through `supabase-js`, with every table locked to the server (RLS on, grants revoked from `anon` and `authenticated`).

## Decision

Use **Supabase Auth** through `@supabase/ssr`, server-side only:

- Sessions live in cookies managed by `@supabase/ssr`. `src/proxy.ts` refreshes them; there is no Supabase client in the browser.
- `lib/auth` is the Data Access Layer and the only code that knows the provider. Features ask it for the current user (`getCurrentUser`, `verifySession`) and never import the SDK for auth.
- User data is read with a per-request client that carries the user's JWT, so RLS on `auth.uid()` is a second layer behind the app's own checks.
- `features/auth` wraps `supabase.auth` behind an `AuthGateway` interface, so its service is tested without module mocks and the provider could be swapped.

## Rejected alternatives

- **Better Auth.** A good library with DB-backed sessions (instant revocation) and portable to any Postgres. Rejected for now: `auth.uid()` doesn't exist without Supabase Auth, so RLS would stop working as a second layer; it adds a direct Postgres connection, its own migrations and a new env var; and we'd own the security patches (it published several advisories in 2026).
- **Clerk / WorkOS.** Mature passkeys and bot protection, and they work with Supabase RLS through third-party auth. Rejected: pricing per active user and identities stored outside our database, synced by webhooks.
- **A Supabase client in the browser.** It's the default in Supabase's guides, but it puts tokens in JavaScript-readable cookies and the SDK in the client bundle. Server Actions cover every flow we need.

## Consequences

- Revocation isn't instant: an access token stays valid until it expires (`jwt_expiry`). Sensitive actions (brokerage, orders) will need a server-validated session check and step-up auth (MFA) before they ship.
- Supabase's per-IP auth rate limits see our server's IP, because calls come from Server Actions. CAPTCHA and our own rate limiting are required before sign-up opens in production.
- Passkeys are in beta in Supabase Auth; revisit when they're stable.
