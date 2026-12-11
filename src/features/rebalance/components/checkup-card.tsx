"use client"

import { PlugZapIcon, RefreshCwIcon, StethoscopeIcon } from "lucide-react"
import { useState } from "react"

import { BrandMark } from "@/components/layout/logo"
import { Notice } from "@/components/product/notice"
import { eyebrowClass } from "@/components/product/section-heading"
import { WorkingSteps } from "@/components/product/working-steps"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { type CheckupLevel, type CheckupOutcome, nextStepFor } from "../checkup"
import { checkupContent as copy, rebalanceContent } from "../content"
import { formatTradingDay } from "../format"
import type { CheckupView } from "../hooks/use-checkup"
import type { AiTierStatus } from "../types"

import { CheckupInsights } from "./checkup-insights"
import { FeedbackNotice } from "./feedback-notice"
import { MovesSheet } from "./moves-sheet"
import { NextStepPanel } from "./next-step"
import { CoverageNotice } from "./proposal-view"

/** The status dot on Rocca's avatar. The title always says it in words. */
const LEVEL_DOT: Record<CheckupLevel, string> = {
  on_track: "bg-brand",
  worth_a_look: "bg-learn",
  needs_attention: "bg-attention",
}

/**
 * Today's check-up on the home: a status, what we found (as small charts)
 * and the one thing to do next, with every move a tap away. Shows whatever
 * `view` holds; the caller runs it (see useCheckup). `ask` is the button
 * that asks Rocca about it.
 */
export function CheckupCard({
  view,
  runId,
  planSaved,
  aiOn,
  aiTier,
  onRun,
  onStop,
  ask,
}: {
  view: CheckupView
  runId: number
  planSaved: boolean
  aiOn: boolean
  aiTier: AiTierStatus
  onRun: () => void
  onStop: () => void
  ask?: React.ReactNode
}) {
  return (
    <section aria-labelledby="checkup-title" className="grid gap-5">
      <Heading view={view} />
      <Body
        view={view}
        runId={runId}
        planSaved={planSaved}
        aiOn={aiOn}
        aiTier={aiTier}
        onRun={onRun}
        onStop={onStop}
        ask={ask}
      />
    </section>
  )
}

function Heading({ view }: { view: CheckupView }) {
  const dot =
    view.status === "done" && view.outcome.status === "ok"
      ? LEVEL_DOT[view.outcome.checkup.level]
      : null
  const title =
    view.status === "done" && view.outcome.status === "ok"
      ? copy.level[view.outcome.checkup.level]
      : view.status === "running"
        ? copy.checking
        : view.status === "waiting"
          ? copy.waiting.title
          : view.status === "off"
            ? copy.off.title
            : copy.notChecked

  return (
    <header className="grid gap-2 border-t border-foreground pt-3">
      <p className={eyebrowClass}>{copy.title}</p>
      <h2
        id="checkup-title"
        className="flex items-center gap-2.5 text-section text-balance"
      >
        <RoccaAvatar dot={dot} busy={view.status === "running"} />
        {title}
      </h2>
    </header>
  )
}

/** Rocca's mark on its dark disc: who did the check-up, with how it went. */
function RoccaAvatar({ dot, busy }: { dot: string | null; busy: boolean }) {
  return (
    <span
      aria-hidden
      className="relative grid size-11 shrink-0 place-items-center rounded-full bg-forest"
    >
      <BrandMark className="size-6 text-lichen" />
      {(dot || busy) && (
        <span
          className={cn(
            "absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full ring-3 ring-background",
            dot ?? "bg-lichen motion-safe:animate-pulse",
          )}
        />
      )}
    </span>
  )
}

function Body({
  view,
  runId,
  planSaved,
  aiOn,
  aiTier,
  onRun,
  onStop,
  ask,
}: React.ComponentProps<typeof CheckupCard>) {
  switch (view.status) {
    case "off":
      return (
        <Notice tone="learn" icon={PlugZapIcon}>
          {copy.off.body}
        </Notice>
      )
    case "waiting":
      return (
        <div className="grid max-w-md gap-4">
          <p className="text-sm text-pretty text-muted-foreground">
            {copy.waiting.body}
          </p>
          <Button size="lg" className="h-12 press sm:w-fit" onClick={onRun}>
            <StethoscopeIcon aria-hidden />
            {copy.run}
          </Button>
        </div>
      )
    case "running":
      return (
        <WorkingSteps
          steps={rebalanceContent.proposeSteps}
          notices={rebalanceContent.proposeNotices}
          startedAt={view.startedAt}
          onStop={onStop}
          className="max-w-md"
        />
      )
    case "error":
      return <FeedbackNotice error={view.error} onRetry={onRun} />
    case "done":
      return (
        <Result
          outcome={view.outcome}
          runId={runId}
          planSaved={planSaved}
          aiOn={aiOn}
          aiTier={aiTier}
          onRun={onRun}
          ask={ask}
        />
      )
  }
}

function Result({
  outcome,
  runId,
  planSaved,
  aiOn,
  aiTier,
  onRun,
  ask,
}: {
  outcome: CheckupOutcome
  runId: number
  planSaved: boolean
  aiOn: boolean
  aiTier: AiTierStatus
  onRun: () => void
  ask?: React.ReactNode
}) {
  const [movesOpen, setMovesOpen] = useState(false)
  const proposal = outcome.status === "ok" ? outcome.checkup.proposal : null

  return (
    <>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-10">
        {outcome.status === "ok" ? (
          <CheckupInsights insights={outcome.checkup.insights} />
        ) : (
          <CoverageNotice coverage={outcome.coverage} />
        )}
        <NextStepPanel
          step={nextStepFor(outcome, planSaved)}
          moves={proposal?.trades.length ?? 0}
          onSeeMoves={() => setMovesOpen(true)}
          onCheckAgain={onRun}
          ask={ask}
        />
      </div>

      <footer className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {proposal?.asOf && (
          <span>{copy.asOf(formatTradingDay(proposal.asOf))}</span>
        )}
        <Button
          variant="link"
          size="sm"
          onClick={onRun}
          className="h-auto px-0 text-xs"
        >
          <RefreshCwIcon aria-hidden />
          {copy.checkAgain}
        </Button>
        <span>{copy.footnote}</span>
      </footer>

      {proposal && (
        <MovesSheet
          proposal={proposal}
          open={movesOpen}
          onOpenChange={setMovesOpen}
          aiOn={aiOn}
          aiTier={aiTier}
          runId={runId}
        />
      )}
    </>
  )
}
