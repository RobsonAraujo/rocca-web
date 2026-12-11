import { ExternalLinkIcon } from "lucide-react"

import { eyebrowClass } from "@/components/product/section-heading"
import { StepMarker } from "@/components/product/step-marker"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { formatQuantity, formatUnitPrice, formatUsd } from "@/lib/money"
import { cn } from "@/lib/utils"

import { rebalanceContent } from "../content"
import { formatShare } from "../format"
import type { ProposedTrade } from "../types"

import { ReasonChips } from "./reason-chips"

const copy = rebalanceContent.trades

/**
 * The proposed orders, biggest first as the engine sends them. Each row
 * opens to show why (reason labels), the share of the portfolio now, in the
 * plan and after, and the headlines the model read. `compact` is a plain
 * list without the details (for chat answers); `numbered` shows each order
 * as a step ("1", "2"…), the order to place them in.
 */
export function ProposedTrades({
  trades,
  compact = false,
  numbered = false,
}: {
  trades: readonly ProposedTrade[]
  compact?: boolean
  numbered?: boolean
}) {
  if (compact) {
    return (
      <ul className="divide-y divide-border/70 text-sm">
        {trades.map((trade) => (
          <li key={trade.ticker} className="py-2">
            <TradeLine trade={trade} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <Accordion
      multiple
      className="divide-y divide-border/70 border-y border-border/70"
    >
      {trades.map((trade, index) => (
        <AccordionItem
          key={trade.ticker}
          value={trade.ticker}
          className="not-last:border-b-0"
        >
          <AccordionTrigger className="items-center gap-3 py-3 hover:no-underline">
            {numbered && (
              <>
                <StepMarker index={index} className="size-6" />
                <span className="sr-only">{copy.step(index + 1)}</span>
              </>
            )}
            <TradeLine trade={trade} />
          </AccordionTrigger>
          <AccordionContent className="grid gap-4 pb-4">
            <TradeDetails trade={trade} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

function TradeLine({ trade }: { trade: ProposedTrade }) {
  const buy = trade.action === "BUY"
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span
        className={cn(
          "inline-flex h-5 w-10 shrink-0 items-center justify-center rounded-md text-xs font-medium",
          buy ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground",
        )}
      >
        {buy ? copy.buy : copy.sell}
      </span>
      <span className="min-w-0 flex-1">
        <span className="font-mono font-medium">{trade.ticker}</span>{" "}
        <span className="text-muted-foreground">
          {copy.shares(formatQuantity(trade.shares))}{" "}
          {copy.at(formatUnitPrice(trade.price, "USD"))}
        </span>
      </span>
      <span className="font-medium whitespace-nowrap tabular-nums">
        {formatUsd(trade.amountCents)}
      </span>
    </span>
  )
}

function TradeDetails({ trade }: { trade: ProposedTrade }) {
  const weights = [
    { label: copy.now, value: trade.weights.current },
    ...(trade.weights.target === null
      ? []
      : [{ label: copy.target, value: trade.weights.target }]),
    { label: copy.after, value: trade.weights.after },
  ]
  return (
    <>
      <div className="grid gap-2">
        <p className={eyebrowClass}>{copy.why}</p>
        <ReasonChips reasons={trade.reasons} explain />
      </div>
      <div className="grid gap-2">
        <p className={eyebrowClass}>{copy.weights}</p>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {weights.map((weight) => (
            <div key={weight.label} className="flex gap-2">
              <dt className="text-muted-foreground">{weight.label}</dt>
              <dd className="font-mono tabular-nums">
                {formatShare(weight.value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {trade.news.length > 0 && (
        <div className="grid gap-2">
          <p className={eyebrowClass}>{copy.news}</p>
          <ul className="grid gap-2 text-sm">
            {trade.news.map((item) => (
              <li
                key={`${item.headline}-${item.publishedAt}`}
                className="grid gap-0.5"
              >
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1 font-medium text-pretty hover:text-brand"
                  >
                    {item.headline}
                    <ExternalLinkIcon
                      aria-hidden
                      className="mt-1 size-3 shrink-0"
                    />
                  </a>
                ) : (
                  <span className="font-medium text-pretty">
                    {item.headline}
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {[
                    item.source,
                    item.publishedAt && formatNewsDate(item.publishedAt),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

function formatNewsDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}
