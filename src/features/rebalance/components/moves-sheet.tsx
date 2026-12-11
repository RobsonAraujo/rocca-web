"use client"

import { ZapIcon } from "lucide-react"

import { SideSheet } from "@/components/product/side-sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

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
 * Nothing here sends an order; the app is read-only.
 */
function PlaceForMe() {
  return (
    <div className="grid gap-2">
      <Button size="lg" disabled className="h-12 w-full gap-2">
        <ZapIcon aria-hidden />
        {copy.placeForMe}
        <Badge variant="secondary">{copy.soon}</Badge>
      </Button>
      <p className="text-xs text-muted-foreground">{copy.soonNote}</p>
    </div>
  )
}
