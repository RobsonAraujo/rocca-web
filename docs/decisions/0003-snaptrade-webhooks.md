# 0003: SnapTrade webhooks keep the dashboard current

- Status: accepted
- Date: 2026-11-29

## Context

SnapTrade does its work in the background. After a user connects, accounts and positions arrive seconds to minutes later. After a disconnect, the connection is deleted asynchronously. The dashboard read the portfolio once, so it showed stale data until a manual reload: no accounts right after connecting, and connections stuck on "Disconnecting…".

A private cache made it worse in development. `"use cache: private"` keeps results in server memory there and serves the old one while a fresh one is computed, so even a full reload could show stale data.

SnapTrade's launch checklist also asks us to detect broken connections through webhooks. Their rate limit is 250 requests a minute across all users, so polling SnapTrade from every open dashboard doesn't scale.

## Decision

**SnapTrade tells our server; the open page asks our server.**

- **The webhook.** `POST /api/webhooks/snaptrade` is public, outside the proxy's protected paths. In order, it:
  1. caps the body at 64 KB;
  2. checks the `Signature` header (base64 HMAC-SHA256 with the consumer key, over the payload's canonical JSON the way SnapTrade's Python example builds it, or over the raw body);
  3. validates the payload with Zod;
  4. stores the event and answers 200.

  Only our own failures answer non-2xx, so SnapTrade retries those. Anything we choose to drop is acknowledged with 200.

- **What's stored.** `brokerage_webhook_events` holds only ids, a type and two times: when it happened and when we received it. There's no market data. Only events that change the dashboard are kept (connections added, deleted, broken, fixed or updated; accounts added or removed; holdings updated), and only for users we know. The `webhookId` is the primary key, so a retry is a no-op. After storing, `after()` deletes that user's events older than 7 days.
- **Replay window: 24 hours.** SnapTrade's sample rejects events older than 5 minutes, but they retry undelivered webhooks starting 30 minutes later. The signature and the idempotent insert already make a replay harmless.
- **The status route.** `GET /dashboard/brokerages/status` needs a session. It returns the signed-in user's latest event time as a "version" and reads only our database, never SnapTrade.
- **The page.** While something is pending, the page polls the status route every 3 seconds and calls `router.refresh()` when the version changes. "Pending" means one of two things:
  - **Syncing:** an account whose positions were never synced, or a connection made in the last 10 minutes without accounts.
  - **Disconnecting:** the disconnect action returns the version from before the delete, and the page waits for a newer one.

  The page also refreshes on its own after 20 and 60 seconds, in case webhooks can't reach us. It gives up after 2 minutes and shows a "Refresh" button.

- **No portfolio cache.** The portfolio is read live on every render, inside `<Suspense>`. The events version is read first, so an event that lands while the portfolio loads triggers one more refresh instead of being missed.
- **No queue yet.** The handler only inserts a row, which is fast. Telling a user by email that a connection broke is slow work that needs retries, so it waits for the job queue (a CLAUDE.md target). For now, the dashboard shows "Needs reconnect".
- **Local development: webhooks are optional.** Without them the page relies on its timed refreshes. To receive real ones, SnapTrade needs a public URL: run a Cloudflare Tunnel (`cloudflared tunnel --url http://localhost:3000`) and set `<tunnel>/api/webhooks/snaptrade` in the SnapTrade dashboard's webhook tab, for the test key. Never point the production key's webhook at a tunnel.

## Rejected alternatives

- **Polling SnapTrade from the browser** (through a status route that calls their API). It's simpler with no webhook to run, but it costs at least 2 requests every few seconds per waiting user against a 250-per-minute limit shared by everyone, and SnapTrade's checklist asks for webhooks anyway.
- **Pushing to the browser** with Supabase Realtime. It needs a Supabase client in the browser, which ADR 0001 rejected.
- **Pushing with Server-Sent Events.** It means long-lived connections on serverless functions, which cost money and time out.
- **Keeping the private cache** and invalidating it on events. Route handlers can't call `updateTag`, and the cache's dev behavior keeps serving stale data. The gain was small.
- **Storing every event, or the payloads.** We only need "something changed", and the payload's `details` aren't needed. Less stored, less to protect and delete.

## Consequences

- An open dashboard polls our database every 3 seconds, and only while something is pending, for at most 2 minutes.
- If webhooks can't reach us (no tunnel locally, a misconfigured URL, SnapTrade down), the page falls back to its timed refreshes and then to the "Refresh" button.
- The webhook endpoint is public and has no rate limit yet. Its signature check is the guard; rate limiting it is on the pre-launch list.
- The production webhook URL must be set in the SnapTrade dashboard before launch. We also need to ask SnapTrade whether a retried webhook keeps its original `eventTimestamp`.
- Emailing users about broken connections waits for the queue.
