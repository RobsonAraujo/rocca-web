import { formatShare } from "@/features/brokerage"
import { formatMoneyRounded, formatQuantity, formatUsd } from "@/lib/money"

import { rebalanceContent as copy, riskProfileContent } from "./content"
import type { InvestmentPlan, Proposal } from "./types"

export { formatShare }

/** "Dec 8, 2026" from "2026-12-08" (a trading day, so read in UTC). */
export function formatTradingDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return day
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

/** "2.9": how many equal holdings the risk behaves like. */
export function formatSpread(spread: number): string {
  return spread.toFixed(1)
}

/** The proposal's one-line answer: what happens to the yearly swing. */
export function verdictOf(proposal: Proposal): string {
  if (proposal.trades.length === 0) return copy.verdict.noTrades
  const from = formatShare(proposal.before.yearlySwing)
  const to = formatShare(proposal.after.yearlySwing)
  if (from === to) return copy.verdict.same(to)
  return proposal.after.yearlySwing < proposal.before.yearlySwing
    ? copy.verdict.lowers(from, to)
    : copy.verdict.raises(from, to)
}

/** "5 trades · $8,629 moved · prices as of Dec 8, 2026". */
export function summaryOf(proposal: Proposal): string {
  const parts = [
    copy.verdict.summary(
      proposal.trades.length,
      formatMoneyRounded(proposal.movedCents, "USD"),
    ),
  ]
  if (proposal.asOf)
    parts.push(copy.verdict.asOf(formatTradingDay(proposal.asOf)))
  return parts.join(" · ")
}

/** The trades as plain text, one per line, to paste into a note or a broker. */
export function tradeListText(proposal: Proposal): string {
  return proposal.trades
    .map(
      (trade) =>
        `${trade.action} ${formatQuantity(trade.shares)} ${trade.ticker} (~${formatUsd(trade.amountCents)})`,
    )
    .join("\n")
}

/** "Moderate · your mix of 3 targets", for the plan line above a proposal. */
export function planSummaryOf(plan: InvestmentPlan): string {
  if (plan.updatedAt === null) return copy.plan.defaults
  const profile = riskProfileContent[plan.riskProfile].label
  return plan.mode === "targets"
    ? copy.plan.targets(profile, plan.targets.length)
    : copy.plan.model(profile)
}
