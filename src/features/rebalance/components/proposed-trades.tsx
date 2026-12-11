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

import { reasonContent, rebalanceContent } from "../content"
import { formatShare } from "../format"
import type { ProposedTrade } from "../types"

import { ReasonChips } from "./reason-chips"

const copy = rebalanceContent.trades

/** How many reasons show on the closed row; the rest live in the details. */
const PREVIEW_REASONS = 2

/**
 * The proposed orders, biggest first as the engine sends them. Each row
 * opens to a tidy panel: share of the portfolio (now → after), the why as
 * short sentences, and headlines when the model read any. `compact` is a
 * plain list without the details (for chat answers); `numbered` shows each
 * order as a step ("1", "2"…), the order to place them in.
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
            <TradeSummary trade={trade} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <Accordion
      multiple
      className={cn(
        numbered
          ? "gap-0"
          : "divide-y divide-border/70 border-y border-border/70",
      )}
    >
      {trades.map((trade, index) => {
        const last = index === trades.length - 1
        return (
          <AccordionItem
            key={trade.ticker}
            value={trade.ticker}
            className={cn(
              "relative not-last:border-b-0",
              numbered && "border-0",
            )}
          >
            {numbered && !last && (
              <span
                aria-hidden
                className="absolute top-9 bottom-0 left-3 w-px -translate-x-1/2 bg-border"
              />
            )}
            <AccordionTrigger
              className={cn(
                "items-start gap-3 hover:no-underline",
                numbered ? "py-3.5" : "py-3",
              )}
            >
              {numbered && (
                <>
                  <StepMarker
                    index={index}
                    className="relative z-10 mt-0.5 size-6"
                  />
                  <span className="sr-only">{copy.step(index + 1)}</span>
                </>
              )}
              <TradeSummary trade={trade} previewReasons />
            </AccordionTrigger>
            <AccordionContent className={cn("pb-4", numbered && "pl-9")}>
              <TradeDetails trade={trade} />
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}

/**
 * Action, ticker and dollar amount on the first line; size and price on the
 * second; optional reason chips so "why" is readable without opening the row.
 */
function TradeSummary({
  trade,
  previewReasons = false,
}: {
  trade: ProposedTrade
  previewReasons?: boolean
}) {
  const buy = trade.action === "BUY"
  return (
    <span className="grid min-w-0 flex-1 gap-1.5 text-left">
      <span className="flex items-baseline justify-between gap-3">
        <span className="flex min-w-0 items-baseline gap-2">
          <span
            className={cn(
              "shrink-0 text-xs font-semibold tracking-wide uppercase",
              buy ? "text-brand" : "text-attention",
            )}
          >
            {buy ? copy.buy : copy.sell}
          </span>
          <span className="truncate font-mono font-semibold">
            {trade.ticker}
          </span>
        </span>
        <span className="shrink-0 font-semibold whitespace-nowrap tabular-nums">
          {formatUsd(trade.amountCents)}
        </span>
      </span>
      <span className="text-sm text-muted-foreground">
        {copy.shares(formatQuantity(trade.shares))}{" "}
        {copy.at(formatUnitPrice(trade.price, "USD"))}
      </span>
      {previewReasons && trade.reasons.length > 0 && (
        <ReasonChips reasons={trade.reasons.slice(0, PREVIEW_REASONS)} />
      )}
    </span>
  )
}

/**
 * Opened row: one inset panel so the chevron reveal stays calm. Weights as
 * a clear grid; why as short sentences (chips already show on the closed
 * row); headlines only when present.
 */
function TradeDetails({ trade }: { trade: ProposedTrade }) {
  const weights = [
    { label: copy.now, value: trade.weights.current },
    ...(trade.weights.target === null
      ? []
      : [{ label: copy.target, value: trade.weights.target }]),
    { label: copy.after, value: trade.weights.after },
  ]

  return (
    <div className="grid gap-4 rounded-xl bg-muted/60 p-3.5 ring-1 ring-foreground/5">
      <div className="grid gap-2">
        <p className={eyebrowClass}>{copy.weights}</p>
        <dl
          className={cn(
            "grid gap-3",
            weights.length === 3 ? "grid-cols-3" : "grid-cols-2",
          )}
        >
          {weights.map((weight) => (
            <div key={weight.label} className="grid gap-0.5">
              <dt className="text-xs text-muted-foreground">{weight.label}</dt>
              <dd className="font-mono text-sm font-medium tabular-nums">
                {formatShare(weight.value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {trade.reasons.length > 0 && (
        <div className="grid gap-2 border-t border-border/70 pt-3">
          <p className={eyebrowClass}>{copy.why}</p>
          <ul className="grid gap-2">
            {trade.reasons.map((code) => {
              const reason = reasonContent[code]
              return (
                <li key={code} className="text-sm text-pretty">
                  <span className="font-medium">{reason.label}</span>
                  <span className="text-muted-foreground">
                    {" — "}
                    {reason.explain}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {trade.news.length > 0 && (
        <div className="grid gap-2 border-t border-border/70 pt-3">
          <p className={eyebrowClass}>{copy.news}</p>
          <ul className="grid gap-2.5">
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
                    className="inline-flex items-start gap-1 text-sm font-medium text-pretty hover:text-brand"
                  >
                    {item.headline}
                    <ExternalLinkIcon
                      aria-hidden
                      className="mt-1 size-3 shrink-0"
                    />
                  </a>
                ) : (
                  <span className="text-sm font-medium text-pretty">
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
    </div>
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
