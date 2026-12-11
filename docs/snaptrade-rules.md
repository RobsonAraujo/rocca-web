# SnapTrade: the rules we must follow

Last reviewed: December 11, 2026.

This is our plain-language reading of SnapTrade's [Developer Terms of Use](https://snaptrade.com/developer-terms-of-use) (updated May 22, 2026), [End User Terms](https://snaptrade.com/terms-and-conditions) (January 8, 2025), [Compliance Policy](https://snaptrade.com/compliance-policy) (September 19, 2024) and [API docs](https://docs.snaptrade.com). It is not legal advice. When a rule is unclear, we ask SnapTrade in writing and record the answer in [Open questions](#open-questions-for-snaptrade).

Read this before changing anything that touches brokerage data. The technical decision is in [ADR 0002](decisions/0002-brokerage-connections-with-snaptrade.md).

🚩 The demo breaks some of these rules on purpose. Every such break is listed, with what unlocks it, in [red-flags.md](red-flags.md).

## In short

- **What SnapTrade does for us.** It connects our users' brokerage accounts to Rocca. The user signs in to their brokerage inside SnapTrade's Connection Portal, so we never see their brokerage username or password. We get read-only access to their accounts, balances and positions.
- **How we use it.** We have a Commercial API key. Each Rocca user gets a SnapTrade user, and we keep that user's secret on our server, encrypted.
- **Why the rules matter.** SnapTrade monitors apps after launch, can ask for documentation and "reserves the right to shut off access to the API for non-compliance". They can also suspend access at any time, for any reason, with no service-level agreement. Breaking a rule can switch off brokerage connections for every Rocca user at once.

## Status legend

| Mark | Meaning                                                          |
| ---- | ---------------------------------------------------------------- |
| ✅   | We follow it today                                               |
| 🛠️   | Being built                                                      |
| ⏳   | Needed before launch                                             |
| ⛔   | Not allowed yet. The rule says what has to happen first          |
| 🧪   | Beta exception: on for testing, must be settled before launch    |
| 🚩   | Broken on purpose for the demo: see [red-flags.md](red-flags.md) |

## The rules

### 1. Users accept SnapTrade's terms before they connect ✅

**What it says.** We have to tell users that their connection goes through a third-party service, and get their agreement to SnapTrade's End User Terms. The agreement must use a checkbox that starts **unchecked**, followed by a **separate** "Agree and Continue" button. We must keep evidence of every acceptance.

**What we do.** A consent page comes before the Connection Portal. Our server refuses to start a connection unless it has a stored acceptance of the current version of the terms. Each acceptance (who, which version, when) is saved in the `brokerage_consents` table, which the app can add to but never edit or delete.

### 2. We don't store market data ✅

**What it says.** We "will not store, resell, or redistribute Market Data". SnapTrade's definition of Market Data includes market values and securities prices. A portfolio is full of both.

**What we do.** We read the portfolio live from SnapTrade every time the user opens it, and keep none of it on our servers or in a cache. From SnapTrade's webhooks we store only that something changed (an event type, ids and a time, kept 7 days), never prices or values ([ADR 0003](decisions/0003-snaptrade-webhooks.md)).

⛔ **Storing portfolio data** (snapshots, history charts, a server cache, data for a machine-learning model) is only allowed after all three of these:

1. SnapTrade authorizes it in writing.
2. Our Privacy Policy is updated. Today it promises we don't keep a copy of brokerage data.
3. Users agree to it.

### 3. We don't share data with third parties, AI providers included ⛔ 🧪

**What it says.** We may not "mine, re-sell, or re-package" users' data for third parties without written consent from **both** the user **and** SnapTrade. We may only collect data on the user's behalf.

**What it means for us.** Before any brokerage data goes to an outside company, we need SnapTrade's written OK and the user's consent. That includes:

- an LLM provider (for example, Rocca's AI reading a user's portfolio);
- analytics tools;
- error-tracking tools;
- anyone else.

Until then, brokerage data stays out of prompts, analytics events, logs and error reports.

🧪 **Beta exception (since 2026-12-10).** The repo owner decided to test AI answers during the closed beta, before SnapTrade's written OK. This breaks the rule above on purpose and has to be settled before launch ([ADR 0007](decisions/0007-portfolio-engine.md)).

- **What's on.** "Ask Rocca" on every page and "Rocca's take" in the check-up's moves. They send the user's holdings, weights, risk figures and proposed trades to the AI provider set in `rocca-engine` (Groq, OpenRouter, Anthropic or another). No name, email or account number.
- **For whom.** Only users who turn on "AI answers (beta)" on the dashboard. It's off by default, and its info icon says it's a test waiting on SnapTrade's approval. The server checks the switch on every request and allows 50 requests per user per day.
- **How to turn it off.**
  - For one user: the switch, or set `profiles.ai_access` to false.
  - For everyone: remove the AI key from the engine's env (it then answers `ai_not_configured`), or remove `ROCCA_ENGINE_URL` from the web's env (this also turns off the check-up).
- **Reminders.** The server logs `[guide] Beta: AI on; SnapTrade rule 3 approval pending` once per process, and the items are in [Before launch](#before-launch).
- **Provider.** Read the provider's data terms before real users' data goes to it: free tiers can allow more use of prompts than paid ones. For the beta, prefer a paid tier whose terms say it doesn't train on API data (for example `ANTHROPIC_API_KEY` in the engine).

The check-up without AI doesn't break this rule: the engine is our own service and keeps nothing about the user.

### 4. We never sell data ✅

**What it says.** We may not "sell, license, or purchase any data obtained from SnapTrade".

### 5. Analysis only when the user asks ⛔ 🚩

**What it says.** In a read-only app like ours, trade suggestions and portfolio analysis must be "pull-based": they happen because the user asked for them.

**What we do.**

- 🚩 **Demo exception (since 2026-12-11).** The Overview runs a check-up of every account when it opens, before the user asks. This breaks the rule on purpose ([red-flags.md, item 2](red-flags.md#2-the-check-up-runs-as-the-home-opens)).
  - The fix is one line: `AUTO_CHECKUP = false` in `src/features/rebalance/constants.ts`.
  - The home then waits for the user to tap "Check my portfolio".
- "Check again" and "Ask Rocca" run only when the user asks.

⛔ **Proactive AI alerts or unprompted suggestions** about a user's portfolio need two things first:

1. SnapTrade confirms in writing that they're compatible with this rule.
2. Rocca is a registered investment adviser, if the suggestions are personalized.

### 6. Data and keys are kept secure ✅

**What it says.** API keys and users' data must be "securely stored and encrypted in transit and at rest", following secure-coding practices.

**What we do.**

- Our SnapTrade key and every user's secret stay on the server. They never go to the browser.
- User secrets are encrypted (AES-256-GCM) before they reach the database.
- All traffic uses HTTPS.
- We never log request URLs, because SnapTrade puts the user's secret in the URL. Logs keep only the HTTP status, the error code and SnapTrade's request ID.

### 7. Security incidents are reported within 24 hours ⏳

**What it says.** We must tell SnapTrade "within 24 hours of any breach" of our systems. They may switch off our API access until it's fixed.

**What we do.** The [incident runbook](#security-incident-24-hour-clock) below.

**Gap:** we have no monitoring or alerting yet, so we might not notice an incident quickly. This has to be fixed before launch.

### 8. A user's data is deleted when they or SnapTrade ask ⏳

**What it says.** We must "delete all End User data passed through the SnapTrade API upon request from the applicable End User or SnapTrade".

**What we do.** We store almost nothing (rule 2), and the [deletion runbook](#data-deletion-request) below covers the rest.

**Gap, to do before launch:** neither SnapTrade's dashboard nor their official command-line tool can delete a SnapTrade user. It takes a signed API call (`DELETE /snapTrade/deleteUser`, which needs only the user's `provider_user_id`, not their secret). We decided not to build that now. Before launch we need a small script, run by the repo owner, that makes this call with our production keys. Until it exists, step 2 of the [deletion runbook](#data-deletion-request) can't be done.

### 9. Users can see and remove their connections ✅

**What it says.** SnapTrade's launch checklist requires that users can view and delete their own connections.

**What we do.** The dashboard lists each connected brokerage with a "Disconnect" button, behind a confirmation. Disconnecting deletes that connection's accounts and holdings at SnapTrade too. SnapTrade does it in the background, so the connection can stay listed for a minute.

### 10. Broken connections are handled ✅ ⏳

**What it says.** Connections break, for example when the user changes their brokerage password or the brokerage's access expires. The launch checklist asks for three things:

1. Detect broken connections through SnapTrade's notifications (webhooks).
2. Offer a way to reconnect.
3. Tell the user.

**What we do.** SnapTrade's webhooks reach `/api/webhooks/snaptrade` (signature-checked). An open dashboard refreshes on its own when one arrives, marks a broken connection "Needs reconnect" and shows a "Reconnect" button, which repairs the same connection. Telling the user by email comes before launch: it needs a job queue.

### 11. No fake endorsements, no SnapTrade branding without permission ✅

**What it says.** We can't suggest that a brokerage endorses Rocca unless there's a real agreement. We can't use SnapTrade's trademarks without their written permission.

**What it means for us.** Naming SnapTrade to explain who handles the connection is expected (rule 1). Using their logo, or implying a partnership, is not.

### 12. Trading ⛔

**What it says (Compliance Policy):**

- The user must consent to **each** order.
- Automatic orders are only acceptable if they are "rules-based and non-stochastic" and the user agreed to them.
- Broad authority to trade for the user is not acceptable unless we're registered with regulators.
- Fully managed accounts are only for a registered investment adviser or a discretionary portfolio manager.

**Our reading.** An order picked by an AI model on its own counts as "stochastic", meaning not decided by fixed rules. So the AI may propose orders, but the user approves every one.

⛔ **Trading is not allowed until we have all of these:**

1. Registration as an investment adviser (RIA).
2. Step-up two-factor authentication (MFA) before any order. The read-only v1 ships without it, on purpose.
3. SnapTrade's Real-time plan.
4. Connections with trading permission. Users reconnect to grant it.
5. Per-order confirmation, an idempotency key, an audit log and tests for the denied cases (see `CLAUDE.md`).

Trading through SnapTrade works at E*TRADE, Webull, Public and tastytrade. Robinhood, Fidelity and Vanguard are read-only.

### 13. Usage limits ✅ ⏳

**What it says.**

- At most 250 API requests per minute, across **all** our users combined.
- Background refreshes no more than 4 times per user per day.
- Transaction history no more than once per account every 24 hours.
- No more than 1 order per second per account.

**What it means for us.** Each dashboard visit makes about 2 requests plus 2 per account. While the page waits on SnapTrade, it asks our own server, not SnapTrade, and refreshes only when a webhook arrives. That's fine for a closed beta. Before opening sign-up, we ask SnapTrade for a higher limit.

### 14. Real users need the paid plan ⏳

**What it says.** The free plan is for testing and personal use only. Commercial use needs the paid plan: $100 a month plus $1 per connected user per month (daily data) or $2 (real-time data).

**What it means for us.**

- The free test key is fine while we build.
- Before real users connect, we apply for production access and set up billing.
- Fidelity and Schwab need extra approval from the brokerage, requested automatically at that point.

## What we can do today

- Let users connect brokerages read-only, through SnapTrade's portal, after they accept SnapTrade's terms (`/dashboard/brokerages/connect`).
- Show accounts, cash and positions on the dashboard, read live, with the time SnapTrade last updated them, plus a total of the real US-dollar accounts.
- Show masked account numbers. SnapTrade only ever gives us the last four digits.
- A check-up against the user's plan, with nothing stored: how it compares and the moves that would bring it back (the Overview, `/dashboard/plan`). 🚩 For the demo it runs as the home opens (rule 5).
- 🧪 Beta only: AI answers about the user's portfolio, for users who turn them on (see rule 3).
- Let users reconnect a broken connection and disconnect any connection.
- Build and test for free with the test key: a simulated "SANDBOX" brokerage plus up to 5 real connections.

## What we can't do yet, and what unlocks it

| We want to                                                               | Unlocked by                                                                    |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Portfolio history charts, or any stored portfolio data                   | SnapTrade's written authorization, an updated Privacy Policy, user consent     |
| Train or tune a model on users' portfolios                               | Same as above, plus anonymization                                              |
| Send portfolio data to an AI provider (🧪 beta exception on, see rule 3) | SnapTrade's written OK and user consent. Send only the fields needed           |
| Proactive alerts or suggestions                                          | SnapTrade's written confirmation, and RIA registration for personalized advice |
| Place orders                                                             | RIA registration, MFA, Real-time plan, trading connections, per-order consent  |
| Let real users connect                                                   | Production access, paid plan, the items in [Before launch](#before-launch)     |
| Open sign-up to everyone                                                 | A higher rate limit, webhooks, monitoring                                      |

## Before launch

- [ ] Apply for production access and set up billing in the SnapTrade dashboard.
- [ ] Privacy Policy names SnapTrade and says what we store.
- [ ] The consent page text is final and reviewed.
- [ ] Set the production webhook URL (`https://www.roccainvest.com/api/webhooks/snaptrade`) in the SnapTrade dashboard. Step by step in the README, "Webhooks em produção".
- [ ] Users get an email when a connection breaks (needs a job queue).
- [ ] A rate limit on the public webhook endpoint.
- [ ] Monitoring and alerting, so we can meet the 24-hour incident rule.
- [ ] A script to delete a SnapTrade user (`DELETE /snapTrade/deleteUser`), so deletion requests can be honored (rule 8). Not built yet, on purpose.
- [ ] Open questions sent to SnapTrade, answers recorded below.
- [ ] A higher API limit, if needed.
- [ ] A per-user limit on starting connections (each connected user costs money).
- [ ] Lawyer review: GLBA (the FTC Safeguards Rule) and whether Brazil's LGPD applies.
- [ ] 🧪 SnapTrade's written OK for sending portfolio data to an AI provider, or AI off for everyone (rule 3).
- [ ] 🧪 A versioned record of each user's AI consent, append-only like `brokerage_consents`. Today the switch keeps only its current value and when it changed.
- [ ] 🧪 A paid AI tier whose terms say it doesn't train on our prompts.
- [ ] The final disclaimer on proposals and AI answers, reviewed (today a placeholder in `rebalance/content.ts`).
- [ ] Every item in [red-flags.md](red-flags.md) is unlocked in writing or fixed.
- [ ] A rate limit on check-ups, per user: on `/dashboard/checkup/run`, and on the engine call each home visit makes while `AUTO_CHECKUP` is on. Today only AI requests have one, 50 per user per day ([ADR 0007](decisions/0007-portfolio-engine.md)).
- [ ] `rocca-engine` deployed on its production host with its own `ROCCA_ENGINE_API_KEY` (not the local one), and the same key plus its https `ROCCA_ENGINE_URL` in the web's production env.

## Runbooks

### Security incident (24-hour clock)

Start the clock the moment anyone suspects a breach. Don't wait until it's confirmed.

1. **Contain.**
   - Rotate our SnapTrade key in the SnapTrade dashboard. This stops every call to SnapTrade, ours and an attacker's.
   - If the database may be exposed, rotate the Supabase secret key too.
2. **Tell SnapTrade** at support@snaptrade.com, within 24 hours, with:
   - what happened;
   - when;
   - which users may be affected;
   - what we've done so far.
3. **Rotate users' SnapTrade secrets.** Do this if both the database and our encryption key (`BROKERAGE_CREDENTIALS_KEY`) may be exposed. SnapTrade has an API call that issues a new secret for a user.
4. **Write down the timeline** as it happens: who noticed, when, and each step taken.
5. **Check with our lawyer** whether others must be told. The FTC must be notified when a breach affects 500 or more people.

### Data deletion request

When a user, or SnapTrade, asks us to delete a user's brokerage data:

1. The repo owner finds the user's `provider_user_id` in the `brokerage_credentials` table (production).
2. Delete that user at SnapTrade. This removes their connections, accounts and holdings there. **The script for this doesn't exist yet (see the gap in rule 8). Until it does, we can't complete a deletion request.**
3. Delete the user's row in `brokerage_credentials`.
4. Reply to whoever asked, confirming the deletion.

Deleting a whole Rocca account follows the same order: SnapTrade first, then our database. Our tables are cleaned up automatically when the account is deleted, but SnapTrade's copy is not.

## Open questions for SnapTrade

Not sent yet. Record each answer here with the date and who answered.

1. Does a short-lived server cache of a user's portfolio count as storing Market Data?
2. Does sending a user's portfolio to an LLM provider that processes it only on our behalf count as sharing with a third party? What consent do you need from us?
3. Are proactive alerts (for example, "your portfolio is 40% in one stock") allowed for a read-only app under the pull-based rule? Does a check-up that runs when the user opens the app count as "asked for"? And would a message to the user (a text) when something changes be allowed?
4. Can our limit of 250 requests per minute be raised, and to what?
5. Can we see your SOC 2 Type II report? What do you commit to telling us if SnapTrade has an incident?
6. Does a retried webhook keep its original `eventTimestamp`? (We accept events up to 24 hours old so retries aren't dropped.)
7. When a user holds a ticker we have no prices for, our engine fetches its price history from our market-data provider by ticker symbol alone (no quantity, no user). Is that fine?

## Sources

- [Developer Terms of Use](https://snaptrade.com/developer-terms-of-use)
- [End User Terms](https://snaptrade.com/terms-and-conditions)
- [Compliance Policy](https://snaptrade.com/compliance-policy)
- [Security](https://snaptrade.com/security)
- [Launch guide](https://docs.snaptrade.com/docs/launch-guide.md)
- [Rate limiting](https://docs.snaptrade.com/docs/ratelimiting.md)
- [Billing](https://docs.snaptrade.com/docs/billing.md)
- [Broker access guide](https://docs.snaptrade.com/docs/broker-access-guide.md)
- [Connections](https://docs.snaptrade.com/docs/connections.md)
- [Command-line tool](https://github.com/passiv/snaptrade-cli)
