# 0007: The portfolio engine (rocca-engine) behind the dashboard

- Status: accepted. Points 3 and 5 amended by [0008](0008-home-checkup.md): the Rebalance page is now the Overview's check-up, which runs as the page opens (a demo exception).
- Date: 2026-12-10

## Context

The dashboard showed the user's live brokerage accounts (ADR 0002) but had no intelligence: the "Ask Rocca" card was decorative. `rocca-engine` is a separate FastAPI service, in its own repo. It takes SnapTrade positions and balances plus the user's preferences and returns proposed trades (it never places them), risk before and after, each holding's share of the risk, reason codes per holding and, optionally, text written by an LLM.

The owner asked to bring it into the dashboard with the most value for the user. They decided:

- AI ships in the beta as an exception to SnapTrade rule 3 ([snaptrade-rules.md](../snaptrade-rules.md#3-we-dont-share-data-with-third-parties-ai-providers-included--)), behind a per-user switch.
- "Ask Rocca" uses a real LLM.
- The disclaimer is a marked placeholder until legal review.
- Where the engine is hosted in production is decided later, so its address comes from the env.

## Decision

1. **Server to server only.** The browser never calls the engine. Route handlers (`/dashboard/rebalance/run`, `/dashboard/rebalance/explain`, `/dashboard/guide/ask`) check the session, validate the body with Zod, read the portfolio live and call `ROCCA_ENGINE_URL` with `X-API-Key`. No CORS is needed, local or with the engine on another domain. The URL must be https outside localhost, because the key travels in a header.
2. **Route handlers, not Server Actions, for engine calls.** An AI answer can take up to about 90 s on a free tier. A route handler gets its own `maxDuration`, and the client can abort it (`useAbortablePost`). Quick writes (the plan, the AI switch) stay Server Actions.
3. **Pull-based (rule 5).** Nothing runs on page load: the user presses "Run proposal" or sends a question.
4. **Nothing from the portfolio is stored (rule 2).** Proposals and conversations live only in client state. The database keeps:
   - the plan, which the user typed (`investment_plans`);
   - the AI switch (`profiles.ai_access`);
   - a daily count of AI requests per user, with no content (`ai_usage`).
5. **The core works without AI.** The Rebalance page is deterministic: reasons come from the engine's reason codes and become text in `rebalance/content.ts`. AI adds only the chat and "Rocca's take". Charts inside chat answers are drawn from the engine's numbers; the model only chooses which blocks to show.
6. **The LLM lives in the engine** (`POST /chat` and `explain`), which already had several providers, rate-limit retries and output checks. The web adds no SDK and no dependency. The web still treats the answer as untrusted: Zod on the response, and the text is dropped when the engine's checks find forbidden phrases or, for "Rocca's take", a traded ticker missing or no disclaimer.
7. **AI is gated on the server.** Every AI request checks `ai_access` and then consumes the daily quota (50 per user, `consume_ai_quota`, callable only with the secret key). The switch is the user's consent and is off by default. After each answer, its tokens are added to `ai_token_usage` per user, UTC day, provider and model (migration 0008, counts only), so usage per month and its cost can be read; a monthly token limit can build on it later.
8. **Errors carry a code, never the engine's text.** The engine returns `{detail, code, retry_after_seconds}`. The web maps the code to one of its own feedback codes and shows copy from `content.ts`; `detail` goes nowhere, since it may contain internals.
9. **Honest waiting.** `/health` reports the AI tier (`free`, `paid`, `local`, `none`), cached for 5 minutes. On a free tier the UI says that answers can take up to a minute and why, shows the real steps with a seconds counter, and offers "Stop waiting" after 10 s.
10. **Scope.** A proposal covers "All accounts" (real accounts, or paper ones when there are none) or one account. The chat always uses "All accounts". Crypto, options, bonds, other currencies and positions without a quantity are left out, and the page says which.

## What leaves our servers

- **To the engine:** positions, balances and the plan. The engine is our own service; it keeps nothing about the user. Its price archive is global market data, not anyone's portfolio.
- **To the LLM provider, only with the AI switch on:** the holdings, their weights, the risk figures and the proposed trades. No name, email or account number.
- **To Massive (market data):** when a held ticker has no price history, the engine fetches it by ticker symbol, with no quantity or user. Confirm with SnapTrade that this is fine (open question to add).

## Rejected alternatives

- **The browser calls the engine directly, with CORS.** It would expose the engine key, or force a per-user token scheme, and put brokerage data in browser-to-engine traffic we can't check.
- **Persisting proposals or conversations** for history and faster reloads. Breaks rule 2 until SnapTrade authorizes it in writing.
- **An LLM SDK in Next.js.** A second home for prompts, providers and checks, plus a dependency. The engine already had all three.
- **Server Actions for the long calls.** No per-call duration or abort, and an action that waits 90 s holds the page's other actions behind it.

## Consequences and follow-ups

- **Before production:** a rate limit on proposals without AI (`/dashboard/rebalance/run`). Today only AI requests are limited.
- **Before launch:** SnapTrade's written OK for AI or AI off for everyone, a versioned AI consent record, and a paid AI tier that doesn't train on our prompts ([Before launch](../snaptrade-rules.md#before-launch)).
- Where the engine runs in production is open. The engine repo has a Dockerfile, and its README says what Vercel would need (prices in external storage, a cron).
- Out of scope for now: streaming answers, conversation history, proactive alerts (rule 5) and placing orders (rule 12).
