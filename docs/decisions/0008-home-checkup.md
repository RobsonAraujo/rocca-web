# 0008: The Overview is a check-up, and Rebalance folds into it

- Status: accepted
- Date: 2026-12-11

## Context

Rocca's users are new to investing. The dashboard showed their accounts and a chat, while the advice sat on a separate "Rebalance" page. That page used a jargon name and only ran when the user pressed a button. The owner wants the product to read as a personal portfolio manager, in the direction of [Volaren](https://volaren.com/): the user opens the app, sees what's going on, and sees what to do next.

The owner decided:

- **The check-up runs as the home opens.** This breaks SnapTrade rule 5 on purpose, for the demo.
- **Rebalance folds into the home** and leaves the menu.
- **Positioning like Volaren's, in our own words.** Volaren is a registered adviser and Rocca isn't, so this is flagged too.
- **Every rule broken on purpose goes into one list**, [red-flags.md](../red-flags.md), so none of it reaches real users unnoticed.
- **Little text, and a visible path.** Short titles, small charts instead of paragraphs, one main button per block, and the path always in view.

## Decision

1. **The engine computes the check-up.** `rocca-engine` has a new `POST /checkup`, with no AI. It runs the same recommendation as `/recommendations`, then `engine/checkup.py` reads a short check-up off it:
   - a level: `on_track`, `worth_a_look` or `needs_attention`;
   - insights, as codes and numbers only;
   - the next move;
   - the full recommendation, so the details need no second call.

   Every insight compares the portfolio now with the portfolio after the moves. So "on plan" and "no moves" always agree, and a plan the limits can't reach isn't held against the user. The web writes all the words (`checkupContent`) and drops insights it can't read.

2. **The home is the core.** It shows, in order:
   - the greeting, with what Rocca is;
   - the path: Connect, Set your plan, Check-up, Your move;
   - today's check-up: a status, what we found and "Do this next";
   - the portfolio.

   The path goes away once all four steps are done.

   The moves and the numbers behind them open in a side panel. "Rocca's take" (AI) is in that panel, only when the user asks. `/dashboard/rebalance` redirects to the home.

3. **What the user does first follows a fixed order.** It's a pure function, `nextStepFor`:
   1. save a plan (until then the check-up follows the defaults);
   2. wait for prices still downloading;
   3. make the biggest move;
   4. nothing to do.

   The path is derived the same way, from what we already know. Nothing new is stored.

4. **Automatic is one flag.** `AUTO_CHECKUP` in `rebalance/constants.ts`.
   - Set to false, the home runs nothing until the user taps "Check my portfolio". That's the fix for rule 5 if SnapTrade says no.
   - While it's true, the server logs a reminder once per process.
5. **One SnapTrade read per page.** The portfolio and the check-up stream in separately. They share one live read through React's `cache()`, which lasts for one render only, so nothing is stored (rule 2).
6. **The rules it breaks are listed in one place.** They're in [red-flags.md](../red-flags.md), marked 🚩 in the code, and linked from CLAUDE.md and [snaptrade-rules.md](../snaptrade-rules.md).

## Alternatives rejected

- **One tap to run, as before.** It's within the rules, but it's what the owner asked to move away from. It remains the fix: `AUTO_CHECKUP = false`.
- **Opt-in auto check-ups ("check my portfolio when I open the app").** Consent from the user doesn't settle rule 5, which is SnapTrade's call, and it adds a setting to store for a demo.
- **Insights computed in the web from `/recommendations`.** It's possible, since the numbers are all there, but the rules would live in two languages and two repos. The engine owns the model; the web owns the words.
- **Keeping the Rebalance page next to the check-up.** Two places to do the same thing, for a beginner, with a jargon name.
