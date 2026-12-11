import type { Portfolio } from "@/features/brokerage"

import { tickerSchema } from "./schema"

/** Enough to pick from at a glance; anything else can still be typed. */
export const MAX_HELD_SUGGESTIONS = 12

/**
 * The tickers the user holds, biggest first, across every account: the
 * "Never trade" picks. Only symbols the plan accepts, each once. Just the
 * tickers leave the server, never amounts.
 */
export function heldTickersOf(portfolio: Portfolio): string[] {
  const value = new Map<string, number>()
  for (const account of portfolio.accounts) {
    for (const position of account.holdings?.positions ?? []) {
      const parsed = tickerSchema.safeParse(position.symbol)
      if (!parsed.success) continue
      value.set(
        parsed.data,
        (value.get(parsed.data) ?? 0) + (position.marketValueCents ?? 0),
      )
    }
  }
  return [...value.entries()]
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
    .slice(0, MAX_HELD_SUGGESTIONS)
    .map(([ticker]) => ticker)
}
