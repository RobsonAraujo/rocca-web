# Red flags: what can't go live without permission

Last reviewed: December 11, 2026.

The demo breaks some rules on purpose, to show where Rocca is going. Each item below was the repo owner's decision. **None of them can reach real users** until what unlocks it is in writing, or until the fix is in.

Every item says:

- what we did, and where it lives;
- which rule or law it breaks;
- what unlocks it;
- the fix, if that never comes.

In code, these spots carry a 🚩 comment pointing here. To find them all:

```sh
grep -rn "🚩" src
```

SnapTrade's rules are in [snaptrade-rules.md](snaptrade-rules.md). This list is not legal advice: a lawyer reviews it before launch.

## 1. AI answers send holdings to an AI provider

- **What and where.** "Ask Rocca" and "Rocca's take" send the user's holdings, weights, risk figures and moves to the engine's AI provider. Only for users who turn on "AI answers (beta)". The gate is `gateAi` in `src/features/rebalance/server.ts`, and the switch is `profiles.ai_access`.
- **Breaks.** SnapTrade rule 3: no brokerage data to third parties without the written consent of SnapTrade and the user.
- **Unlocked by.** SnapTrade's written OK, plus a versioned record of each user's consent.
- **Fix.** Turn AI off for everyone. Either remove the AI key from the engine, or set every `profiles.ai_access` to false.
- **More.** [Rule 3](snaptrade-rules.md#3-we-dont-share-data-with-third-parties-ai-providers-included--) and [ADR 0007](decisions/0007-portfolio-engine.md).

## 2. The check-up runs as the home opens

- **What and where.** The Overview reads the accounts and runs the check-up without the user asking. The switch is `AUTO_CHECKUP` in `src/features/rebalance/constants.ts`. The server logs a reminder once per process.
- **Breaks.** SnapTrade rule 5: in a read-only app, analysis is pull-based. It runs only when the user asks.
- **Unlocked by.** SnapTrade's written confirmation that an analysis shown when the app opens is allowed. This is [open question 3](snaptrade-rules.md#open-questions-for-snaptrade). Because the check-up is personalized, it also needs an RIA (see item 4).
- **Fix.** Set `AUTO_CHECKUP = false`. The home then shows "Check my portfolio", and nothing runs until the user taps it. The check-up itself stays.
- **Also before launch.**
  - Today every home visit calls SnapTrade and the engine.
  - That needs a rate limit per user, on the home and on `/dashboard/checkup/run`.

## 3. Positioning as a portfolio manager

- **What and where.** The home says "Your AI portfolio manager". This is modelled on [Volaren](https://volaren.com/), in our own words.
  - The copy is `tagline` in `src/features/dashboard/content.ts`, marked 🚩.
- **Breaks.** The Investment Advisers Act. Volaren can say this because it is a registered investment adviser (SEC, CRD 344957). Rocca isn't one, and CLAUDE.md forbids copy that reads like personalized advice.
- **Unlocked by.** RIA registration (or a lawyer's written opinion that we don't need it), plus a lawyer's review of the copy.
- **Fix.** Rewrite the 🚩 copy as a tool, not a manager. For example: "See how your portfolio compares with your plan."

## 4. A personalized "Do this next"

- **What and where.** The check-up tells the user what to do with their own money:
  - "Do this next: Sell 25 TSLA";
  - the numbered moves;
  - "Set my plan" first.
  - Before, these proposals only ran when the user pressed a button. They still say "Not investment advice", but a disclaimer doesn't change what the advice is.
  - The copy is `checkupContent` in `src/features/rebalance/content.ts`, marked 🚩. The order of the steps is `nextStepFor` in `src/features/rebalance/checkup.ts`.
- **Breaks.** The Investment Advisers Act. Personalized buy and sell suggestions for a beginner are advice, even from software and even on request.
- **Unlocked by.** RIA registration, or a lawyer's written opinion on how the product may present them.
- **Fix.** Show the analysis only: risk against the plan, where the risk comes from, and the mix. Remove "Do this next" and the moves. The final disclaimer also needs review: today it's a placeholder (`PROPOSAL_DISCLAIMER`).

## 5. "Coming soon": phone alerts and all your money

- **What and where.** Once the path is done, the home says "Rocca will message your phone when something needs a look" and "Rocca will look after all your money, not just investments: connect your bank too".
  - The copy is `soon` in `src/features/dashboard/content.ts`, marked 🚩.
- **Breaks.** It promises proactive alerts, which [rule 5](snaptrade-rules.md) doesn't allow until SnapTrade confirms in writing. Texting users also needs their opt-in consent (TCPA in the US). Looking after "all your money" is the same adviser question as item 3, and a bank connection needs its own aggregator and terms.
- **Unlocked by.** SnapTrade's written OK, a consent flow for messages, RIA (item 3), and both features on the launch roadmap.
- **Fix.** Remove `SoonNote` from `home-guide.tsx`.

## 6. "Coming soon": placing trades for the user

- **What and where.** "Your moves" opens with a disabled "Place these trades for me" button, marked "Coming soon": "Soon Rocca will place them in your brokerage once you confirm".
  - The copy is `sheet.placeForMe` and `sheet.soonNote` in `src/features/rebalance/content.ts`, and `PlaceForMe` in `src/features/rebalance/components/moves-sheet.tsx`, both marked 🚩. It sends nothing.
- **Breaks.** It promises order execution. Placing trades on advice is the adviser question of items 3 and 4, and the connections are read-only today (SnapTrade, ADR 0002). CLAUDE.md requires step-up MFA, explicit confirmation, an idempotency key and an audit log for any order.
- **Unlocked by.** RIA (or a broker-dealer partner), SnapTrade trading access, and the order safeguards above on the launch roadmap.
- **Fix.** Remove `PlaceForMe` from `moves-sheet.tsx`.

## Before launch

- [ ] Every item above is unlocked in writing or fixed.
- [ ] `grep -rn "🚩" src` returns only items that were unlocked, each with the date and who approved it.
- [ ] The [Before launch](snaptrade-rules.md#before-launch) checklist in snaptrade-rules.md is done.
