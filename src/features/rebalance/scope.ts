import { type Portfolio, totalScope, totalValue } from "@/features/brokerage"

import { ALL_ACCOUNTS } from "./constants"
import { rebalanceContent as copy } from "./content"
import type { ScopeOption } from "./types"

/**
 * The scope picker's options: every account the dashboard adds up first
 * ("All accounts"), then each account on its own, with its value.
 */
export function scopeOptions(portfolio: Portfolio): ScopeOption[] {
  const kind = totalScope(portfolio)
  const brokerages = new Map(
    portfolio.connections.map((c) => [c.id, c.brokerageName]),
  )
  return [
    {
      value: ALL_ACCOUNTS,
      label: kind === "paper" ? copy.paperAccounts : copy.allAccounts,
      valueCents: totalValue(portfolio, kind).cents,
    },
    ...portfolio.accounts.map((account) => ({
      value: account.id,
      label: [
        brokerages.get(account.connectionId),
        account.name,
        account.maskedNumber,
      ]
        .filter(Boolean)
        .join(" · "),
      valueCents:
        account.totalValue?.currency === "USD"
          ? account.totalValue.cents
          : null,
    })),
  ]
}
