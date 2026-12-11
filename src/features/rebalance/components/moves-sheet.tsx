"use client"

import { ZapIcon } from "lucide-react"

import { SideSheet } from "@/components/product/side-sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { ALL_ACCOUNTS } from "../constants"
import { checkupContent } from "../content"
import type { AiTierStatus, Proposal } from "../types"

import { ProposalView } from "./proposal-view"
import { RoccasTake } from "./roccas-take"

const copy = checkupContent.sheet

/**
 * Every move of the check-up and the numbers behind them, in a panel over
 * the home. "Rocca's take" always sits under the list; with AI on it runs
 * only when the user asks, otherwise it says how to turn AI on. `runId`
 * starts the take over for each check-up.
 */
export function MovesSheet({
  proposal,
  open,
  onOpenChange,
  aiOn,
  aiTier,
  runId,
}: {
  proposal: Proposal
  open: boolean
  onOpenChange: (open: boolean) => void
  aiOn: boolean
  aiTier: AiTierStatus
  runId: number
}) {
  return (
    <SideSheet
      eyebrow={copy.eyebrow}
      title={copy.title}
      closeLabel={copy.close}
      open={open}
      onOpenChange={onOpenChange}
    >
      <ProposalView
        proposal={proposal}
        afterMoves={proposal.trades.length > 0 ? <PlaceForMe /> : null}
        take={
          <RoccasTake
            key={runId}
            scope={ALL_ACCOUNTS}
            aiTier={aiTier}
            enabled={aiOn}
          />
        }
      />
    </SideSheet>
  )
}

/**
 * 🚩 A preview of placing the moves for the user: shown, never enabled.
 * Nothing here sends an order; the app is read-only. The loop under the
 * button is the ambition: see → place → confirm with you.
 */
function PlaceForMe() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Button size="lg" disabled className="h-12 w-full gap-2">
          <ZapIcon aria-hidden />
          {copy.placeForMe}
          <Badge variant="secondary">{copy.soon}</Badge>
        </Button>
        <p className="text-xs text-muted-foreground">{copy.soonNote}</p>
      </div>
      <PlaceLoop />
    </div>
  )
}

/** Static see → place → confirm strip. No actions; demo of the future loop. */
function PlaceLoop() {
  const steps = [
    { label: copy.loop.see, soon: false },
    { label: copy.loop.place, soon: true },
    { label: copy.loop.confirm, soon: true },
  ] as const

  return (
    <div className="grid gap-2 rounded-xl bg-muted/60 p-3.5 ring-1 ring-foreground/5">
      <p className="font-mono text-eyebrow text-muted-foreground uppercase">
        {copy.loop.label}
      </p>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm">
        {steps.map((step, index) => (
          <li key={step.label} className="flex items-center gap-2">
            {index > 0 && (
              <span aria-hidden className="text-muted-foreground">
                →
              </span>
            )}
            <span
              className={cn(
                "font-medium",
                step.soon ? "text-muted-foreground" : "text-foreground",
              )}
            >
              {step.label}
            </span>
            {step.soon && (
              <Badge variant="secondary" className="h-5 px-1.5 text-[0.65rem]">
                {copy.soon}
              </Badge>
            )}
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">{copy.loop.note}</p>
    </div>
  )
}
