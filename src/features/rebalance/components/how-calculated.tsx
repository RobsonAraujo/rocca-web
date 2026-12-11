import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { eyebrowClass } from "@/components/product/section-heading"

import { rebalanceContent, riskProfileContent } from "../content"
import { formatTradingDay } from "../format"
import type { Proposal } from "../types"

import { ReasonChips } from "./reason-chips"

const copy = rebalanceContent.method

/**
 * The method behind the proposal, folded away: the plan it followed, the
 * prices' date, how named targets became tickers, the holdings it left
 * alone and why, and the engine's own notes.
 */
export function HowCalculated({ proposal }: { proposal: Proposal }) {
  const facts = [
    {
      label: copy.profile,
      value: riskProfileContent[proposal.riskProfile].label,
    },
    {
      label: copy.mode,
      value: proposal.mode === "targets" ? copy.modeTargets : copy.modeModel,
    },
    ...(proposal.asOf
      ? [{ label: copy.asOf, value: formatTradingDay(proposal.asOf) }]
      : []),
  ]
  const holds = proposal.holds.filter((hold) => hold.reasons.length > 0)

  return (
    <Accordion className="border-y border-border/70">
      <AccordionItem value="method">
        <AccordionTrigger className="py-3 text-base hover:no-underline">
          {copy.heading}
        </AccordionTrigger>
        <AccordionContent className="grid gap-5 pb-5 text-sm">
          <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="grid gap-0.5">
                <dt className={eyebrowClass}>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>

          {proposal.resolvedTargets.length > 0 && (
            <div className="grid gap-1.5">
              <p className={eyebrowClass}>{copy.resolved}</p>
              <p>
                {proposal.resolvedTargets
                  .map((target) => `${target.name} → ${target.ticker}`)
                  .join(" · ")}
              </p>
            </div>
          )}

          {holds.length > 0 && (
            <div className="grid gap-2">
              <p className={eyebrowClass}>
                {rebalanceContent.trades.holdsHeading}
              </p>
              <ul className="grid gap-2">
                {holds.map((hold) => (
                  <li
                    key={hold.ticker}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <span className="w-16 font-mono font-medium">
                      {hold.ticker}
                    </span>
                    <ReasonChips reasons={hold.reasons} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {proposal.notes.length > 0 && (
            <div className="grid gap-1.5">
              <p className={eyebrowClass}>{copy.notes}</p>
              <ul className="grid list-disc gap-1 pl-5 text-muted-foreground">
                {proposal.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
