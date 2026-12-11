"use client"

import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import { RichText } from "@/components/product/rich-text"
import { WorkingSteps } from "@/components/product/working-steps"
import { Button } from "@/components/ui/button"
import { routes } from "@/config/routes"
import {
  aiNotices,
  aiSteps,
  type AiTierStatus,
  type ChatBlock,
  feedbackText,
  isRetryable,
  MixShift,
  type Proposal,
  ProposedTrades,
  rebalanceContent,
  RiskShift,
  RiskSources,
  STOP_AI_NOTE,
} from "@/features/rebalance"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"
import type { Turn } from "../conversation"

import { useGuide } from "./guide-provider"

const copy = dashboardContent.guide

const bubble = "rounded-2xl px-4 py-3 text-sm leading-relaxed text-pretty"

/** One turn of the conversation: the user's question or Rocca's side. */
export function GuideTurn({
  turn,
  aiTier,
  onStop,
  onRetry,
}: {
  turn: Turn
  aiTier: AiTierStatus
  onStop: () => void
  onRetry: (question: string) => void
}) {
  if (turn.role === "user") {
    return (
      <li className="flex justify-end">
        <p
          className={cn(
            bubble,
            "max-w-[85%] rounded-tr-md bg-lichen text-forest",
          )}
        >
          <span className="sr-only">{copy.you}: </span>
          {turn.content}
        </p>
      </li>
    )
  }

  return (
    <li className={cn(bubble, "grid gap-3 rounded-tl-md bg-forest-raised")}>
      {turn.status === "pending" && (
        <WorkingSteps
          surface="forest"
          steps={aiSteps}
          notices={aiTier === "free" ? aiNotices.free : aiNotices.other}
          startedAt={turn.startedAt}
          onStop={onStop}
          stopNote={STOP_AI_NOTE}
        />
      )}

      {turn.status === "stopped" && (
        <p className="text-forest-muted">{copy.stopped}</p>
      )}

      {turn.status === "error" && (
        <ErrorBubble
          error={turn.error}
          onRetry={() => onRetry(turn.question)}
        />
      )}

      {turn.status === "answered" && (
        <>
          <RichText text={turn.content ?? copy.fallbackAnswer} />
          {turn.proposal && turn.show.length > 0 && (
            <AnswerBlocks show={turn.show} proposal={turn.proposal} />
          )}
          {turn.proposal && (
            <ChatLink
              href={routes.rebalance}
              className="inline-flex items-center gap-1 text-sm font-medium text-lichen underline-offset-4 hover:underline"
            >
              {copy.seeProposal}
              <ArrowRightIcon aria-hidden className="size-3.5" />
            </ChatLink>
          )}
          {turn.ai.waitedSeconds > 5 && (
            <p className="font-mono text-eyebrow text-forest-muted uppercase">
              {copy.answeredIn(turn.ai.elapsedSeconds, turn.ai.tier)}
            </p>
          )}
        </>
      )}
    </li>
  )
}

/** A link out of the chat: it closes the dialog so the page shows. */
function ChatLink(props: React.ComponentProps<typeof Link>) {
  const { close } = useGuide()
  return <Link {...props} onClick={close} />
}

function ErrorBubble({
  error,
  onRetry,
}: {
  error: Extract<Turn, { status: "error" }>["error"]
  onRetry: () => void
}) {
  const { title, body } = feedbackText(error)
  return (
    <div role="alert" className="grid gap-2">
      <p className="font-medium">{title}</p>
      <p className="text-forest-muted">{body}</p>
      <div className="flex flex-wrap gap-2">
        {isRetryable(error.code) && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRetry}
            className="border-forest-foreground/25 bg-transparent text-forest-foreground hover:bg-forest-foreground/10 hover:text-forest-foreground"
          >
            {rebalanceContent.retry}
          </Button>
        )}
        {error.code === "not_connected" && (
          <ChatLink
            href={routes.connectBrokerage}
            className="text-sm font-medium text-lichen underline-offset-4 hover:underline"
          >
            {rebalanceContent.connect}
          </ChatLink>
        )}
        {(error.code === "ai_rate_limited" ||
          error.code === "ai_not_configured") && (
          <ChatLink
            href={routes.rebalance}
            className="text-sm font-medium text-lichen underline-offset-4 hover:underline"
          >
            {rebalanceContent.goRebalance}
          </ChatLink>
        )}
      </div>
    </div>
  )
}

/**
 * The charts the answer asked for, drawn from the engine's numbers (never
 * from the model's text), on a light card inside the bubble.
 */
function AnswerBlocks({
  show,
  proposal,
}: {
  show: readonly ChatBlock[]
  proposal: Proposal
}) {
  return (
    <div className="grid gap-5 rounded-xl bg-card p-4 text-foreground">
      {show.map((block) => {
        if (block === "risk") {
          return (
            <RiskShift
              key={block}
              before={proposal.before}
              after={proposal.after}
              compact
            />
          )
        }
        if (block === "risk_sources") {
          return (
            <RiskSources
              key={block}
              sources={proposal.riskSources}
              limit={4}
              compact
            />
          )
        }
        if (block === "trades") {
          return (
            <ProposedTrades
              key={block}
              trades={proposal.trades.slice(0, 5)}
              compact
            />
          )
        }
        return <MixShift key={block} mix={proposal.mix} compact />
      })}
    </div>
  )
}
