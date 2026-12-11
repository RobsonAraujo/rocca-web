import { ArrowRightIcon, RefreshCwIcon } from "lucide-react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { routes } from "@/config/routes"
import { formatMoneyRounded, formatQuantity } from "@/lib/money"
import { cn } from "@/lib/utils"

import type { NextStep } from "../checkup"
import { checkupContent, reasonContent, rebalanceContent } from "../content"

const copy = checkupContent.next

const primary =
  "h-12 w-full press bg-lichen text-forest hover:bg-lichen/90 focus-visible:ring-lichen/50"

/** For the panel's outline buttons (Ask Rocca), on the dark surface. */
export const nextStepOutline =
  "border-forest-muted/40 bg-transparent text-forest-foreground hover:bg-forest-raised hover:text-forest-foreground"

/**
 * "Do this next": one step on the dark card, the biggest button on the screen. A move opens
 * every move (`onSeeMoves`); waiting on prices checks again. `ask` is the
 * quieter way to ask Rocca about it.
 */
export function NextStepPanel({
  step,
  moves,
  onSeeMoves,
  onCheckAgain,
  ask,
}: {
  step: NextStep
  /** How many moves the check-up proposes (0 when none). */
  moves: number
  onSeeMoves: () => void
  onCheckAgain: () => void
  ask?: React.ReactNode
}) {
  return (
    <section
      aria-labelledby="next-step-title"
      className={cn(
        "grid content-start gap-4 rounded-xl p-5",
        "bg-forest text-forest-foreground",
      )}
    >
      <p className="font-mono text-eyebrow text-lichen uppercase">
        {copy.eyebrow}
      </p>
      <StepBody
        step={step}
        moves={moves}
        onSeeMoves={onSeeMoves}
        onCheckAgain={onCheckAgain}
      />
      {ask}
    </section>
  )
}

function StepBody({
  step,
  moves,
  onSeeMoves,
  onCheckAgain,
}: Omit<React.ComponentProps<typeof NextStepPanel>, "ask">) {
  const seeMoves = (
    <Button size="lg" className={primary} onClick={onSeeMoves}>
      {copy.seeMoves(moves)}
      <ArrowRightIcon aria-hidden />
    </Button>
  )
  const checkAgain = (
    <Button size="lg" className={primary} onClick={onCheckAgain}>
      <RefreshCwIcon aria-hidden />
      {checkupContent.checkAgain}
    </Button>
  )

  switch (step.kind) {
    case "set_plan":
      return (
        <>
          <Title body={copy.set_plan.body}>{copy.set_plan.title}</Title>
          <Link
            href={routes.plan}
            className={buttonVariants({ size: "lg", className: primary })}
          >
            {copy.set_plan.action}
            <ArrowRightIcon aria-hidden />
          </Link>
          {moves > 0 && (
            <Button
              variant="ghost"
              onClick={onSeeMoves}
              className="w-full text-forest-foreground hover:bg-forest-raised hover:text-forest-foreground"
            >
              {copy.seeMoves(moves)}
            </Button>
          )}
        </>
      )
    case "wait_prices":
      return (
        <>
          <Title body={copy.wait_prices.body(step.tickers.join(", "))}>
            {copy.wait_prices.title}
          </Title>
          {checkAgain}
        </>
      )
    case "no_data":
      return (
        <>
          <Title body={copy.no_data.body}>{copy.no_data.title}</Title>
          {checkAgain}
        </>
      )
    case "trade": {
      const { trade } = step
      const action =
        trade.action === "BUY"
          ? rebalanceContent.trades.buy
          : rebalanceContent.trades.sell
      return (
        <>
          <Title
            body={copy.trade.amount(
              formatMoneyRounded(trade.amountCents, "USD"),
            )}
          >
            {copy.trade.title(
              action,
              formatQuantity(trade.shares),
              trade.ticker,
            )}
          </Title>
          {trade.reasons.length > 0 && (
            <p className="text-sm text-forest-muted">
              <span className="font-medium text-forest-foreground">
                {copy.why}:
              </span>{" "}
              {trade.reasons
                .slice(0, 2)
                .map((code) => reasonContent[code].label)
                .join(" · ")}
            </p>
          )}
          {seeMoves}
        </>
      )
    }
    case "on_plan":
      return <Title body={copy.on_plan.body}>{copy.on_plan.title}</Title>
  }
}

function Title({
  children,
  body,
}: {
  children: React.ReactNode
  body: string
}) {
  return (
    <div className="grid gap-1">
      <h3 id="next-step-title" className="text-card-title text-balance">
        {children}
      </h3>
      <p className="text-sm text-forest-muted">{body}</p>
    </div>
  )
}
