# 0002: Read-only brokerage connections with SnapTrade

- Status: accepted
- Date: 2026-11-28

## Context

Signed-in users need to connect their brokerage accounts so Rocca can show their real portfolio. The first version is read-only. Trading comes later, after RIA registration.

We compared aggregators:

- **SnapTrade** specializes in brokerages, publishes its pricing ($100/month plus $1–2 per connected user) and supports trading through the same integration at several brokerages.
- **Plaid Investments** (used by Astor) covers more institutions (401(k), HSA, banks), but it never trades, refreshes 1–4 times a day and doesn't publish its Investments pricing.
- **Mesh** focuses on crypto and transfers.
- **Yodlee, MX and Finicity** are enterprise, bank-first products.

SnapTrade's terms shape the design (see [docs/snaptrade-rules.md](../snaptrade-rules.md)):

- Storing "Market Data" (prices, market values) is forbidden.
- Sharing end-user data with third parties needs written consent from the user and SnapTrade.
- Users must accept SnapTrade's End User Terms through an unchecked checkbox and a separate button, with stored evidence.
- Analysis must be pull-based in a read-only app.
- Incidents must be reported within 24 hours.
- The API allows 250 requests per minute per client.

Our Privacy Policy also promises that we don't keep a copy of brokerage data.

## Decision

Use **SnapTrade with a Commercial API key**, read-only, behind a `BrokerageProvider` interface (the `news/providers` pattern).

- **Live reads, nothing stored.**
  - The portfolio is fetched from SnapTrade on each visit, inside `<Suspense>`.
  - ~~It is cached with `"use cache: private"`, so it lives only in the user's browser and never in the shared server cache.~~ Superseded by [0003](0003-snaptrade-webhooks.md): no cache at all. In development that cache served stale data, and webhooks now say when to refresh.
- **Two tables.** Both have RLS on, grants revoked from `anon` and `authenticated`, and are reachable only with the secret key.
  - `brokerage_credentials` holds each user's SnapTrade user id (a random UUID, not our id) and their `userSecret`.
  - `brokerage_consents` records each acceptance of SnapTrade's End User Terms. It is append-only.
- **Encryption.** `userSecret` is encrypted with AES-256-GCM (`node:crypto`) in `lib/crypto`. The key is versioned and the user id is bound as additional data. Without our `consumerKey`, a leaked secret can't call the API, because every request is signed.
- **Credentials are read with the secret key.** This is an exception to "read user data as the user": they are a system secret and are never exposed to PostgREST. Queries always filter by the user id from `verifySession()`.
- **Our own client, no SDK.** It uses `fetch` and HMAC-SHA256 request signing. Every response is validated with Zod. Request URLs are never logged, because they carry the `userSecret`.
- **Full-page redirect to the Connection Portal**, through a Server Action, after a consent page. The callback validates `status` and trusts nothing else in the query string.
- **Money.** Amounts are handled as integer cents and quantities as exact decimals in `lib/money`. SnapTrade returns positions as decimal strings, so no floats are involved there.

## Rejected alternatives

- **Plaid.** It has better coverage, but it can't trade, refreshes less often and has opaque pricing. It can be added later as a second provider if users miss 401(k) or HSA accounts.
- **Both aggregators now.** That doubles the integration, tests and contracts before we know we need it.
- **Storing daily snapshots** (history charts, data for a model). SnapTrade's terms forbid storing Market Data without written authorization, and storing it would break our Privacy Policy. Revisit once SnapTrade answers in writing.
- **SnapTrade OAuth app.** Users would need a SnapTrade Personal account, and we couldn't delete connections from our app (`deleteConnection` returns 403 for OAuth apps).
- **`snaptrade-typescript-sdk`.** We use about eight endpoints and validate every response anyway. Signing is a few lines of `node:crypto`.
- **Embedding the portal** (iframe, `snaptrade-react`). It adds a client dependency and postMessage handling. A redirect works without JavaScript.
- **Supabase Vault for the secret.** Anyone with database access could read the decrypted view. With application-level encryption, a database dump alone is useless.

## Consequences

- **MFA before trading.** Read-only connections ship without step-up auth. Before any action that moves money, sends an order or upgrades a connection to `trade`, require MFA (Supabase Auth TOTP) verified on the server (`aal2`), with a test for the denied case.
- **No history.** Without stored data there are no history charts and no training data. Any of that needs SnapTrade's written authorization, a Privacy Policy update and user consent first.
- **No brokerage data to AI.** The AI can't receive brokerage data until SnapTrade and the user consent in writing. Proactive analysis is blocked until SnapTrade confirms it fits the pull-based rule.
- **Rate limit.** Each dashboard visit makes about 2 + 2N SnapTrade calls (N accounts), against a limit of 250 per minute for all users. That fits a closed beta. Before opening sign-up, we need a higher limit or an authorized cache.
- **Before launch** we need:
  - webhooks for broken connections, with signature check, replay window and idempotency by `webhookId`;
  - a notification to the user;
  - a decision on the job queue;
  - monitoring good enough for the 24-hour incident rule;
  - a way to delete a SnapTrade user, which neither their dashboard nor their CLI offers.
