import { CircleDashedIcon } from "lucide-react"

import { Notice } from "@/components/product/notice"
import { SectionHeading } from "@/components/product/section-heading"

import { notModelledContent, rebalanceContent as copy } from "../content"
import { summaryOf, verdictOf } from "../format"
import type { Proposal, ProposalCoverage } from "../types"

import { CopyTradeList } from "./copy-trade-list"
import { HowCalculated } from "./how-calculated"
import { MixShift } from "./mix-shift"
import { ProposedTrades } from "./proposed-trades"
import { RiskShift } from "./risk-shift"
import { RiskSources } from "./risk-sources"

/**
 * A check-up's moves and the numbers behind them, in reading order: the
 * verdict, the moves as numbered steps, the optional AI explain (`take`)
 * right under them so it stays with the list, then how to place them,
 * risk, sources, mix, what was left out, and how it was worked out.
 * `afterMoves` is e.g. a coming-soon "place for me".
 */
export function ProposalView({
  proposal,
  take,
  afterMoves,
}: {
  proposal: Proposal
  take?: React.ReactNode
  afterMoves?: React.ReactNode
}) {
  return (
    <div className="grid gap-10">
      <header className="grid gap-2">
        <p className="text-card-title text-balance">{verdictOf(proposal)}</p>
        <p className="text-sm text-muted-foreground">{summaryOf(proposal)}</p>
      </header>

      {proposal.trades.length > 0 && (
        <section className="grid gap-4">
          <SectionHeading
            eyebrow={copy.trades.eyebrow}
            title={copy.trades.heading}
            action={<CopyTradeList proposal={proposal} />}
          />
          <ProposedTrades trades={proposal.trades} numbered />
          {take}
          <p className="text-sm text-muted-foreground">{copy.trades.placeIt}</p>
          {afterMoves}
        </section>
      )}

      {/* Explain still shows when there are no trades (coverage-only). */}
      {proposal.trades.length === 0 && take}

      <section className="grid gap-5">
        <SectionHeading eyebrow={copy.risk.eyebrow} title={copy.risk.heading} />
        <RiskShift before={proposal.before} after={proposal.after} />
      </section>

      <section className="grid gap-5">
        <SectionHeading
          eyebrow={copy.sources.eyebrow}
          title={copy.sources.heading}
          description={copy.sources.caption}
        />
        <RiskSources sources={proposal.riskSources} />
      </section>

      <section className="grid gap-5">
        <SectionHeading eyebrow={copy.mix.eyebrow} title={copy.mix.heading} />
        <MixShift mix={proposal.mix} />
      </section>

      <CoverageNotice coverage={proposal.coverage} />

      <HowCalculated proposal={proposal} />

      <p className="max-w-prose text-xs leading-relaxed text-muted-foreground">
        {copy.disclaimer}
      </p>
    </div>
  )
}

/** What this proposal couldn't include, and whether waiting will fix it. */
export function CoverageNotice({ coverage }: { coverage: ProposalCoverage }) {
  const lines: string[] = []
  const notFetching = coverage.notModelled.filter(
    (item) => !coverage.fetching.includes(item.ticker),
  )
  if (notFetching.length > 0) {
    lines.push(
      copy.coverage.notModelled(
        notFetching
          .map((item) => `${item.ticker} (${notModelledContent[item.reason]})`)
          .join(", "),
      ),
    )
  }
  if (coverage.fetching.length > 0) {
    lines.push(copy.coverage.fetching(coverage.fetching.join(", ")))
  }
  if (coverage.accountsLeftOut > 0) {
    lines.push(copy.coverage.accountsLeftOut(coverage.accountsLeftOut))
  }
  if (lines.length === 0) return null

  return (
    <Notice
      tone="attention"
      icon={CircleDashedIcon}
      title={copy.coverage.title}
    >
      {lines.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
    </Notice>
  )
}
