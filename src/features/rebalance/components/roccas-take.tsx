"use client"

import { GraduationCapIcon, SparklesIcon } from "lucide-react"
import { useState } from "react"

import { RichText } from "@/components/product/rich-text"
import { eyebrowClass } from "@/components/product/section-heading"
import { WorkingSteps } from "@/components/product/working-steps"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { routes } from "@/config/routes"
import { useAbortablePost } from "@/hooks/use-abortable-post"
import { cn } from "@/lib/utils"

import {
  aiNotices,
  aiSteps,
  FREE_TIER_NOTE,
  rebalanceContent,
  STOP_AI_NOTE,
} from "../content"
import { type ApiError, readApiResult } from "../feedback"
import type { ExplainResult, WithoutUsage } from "../service"
import type { AiTierStatus } from "../types"

import { FeedbackNotice } from "./feedback-notice"

const copy = rebalanceContent.take

type ExplainData = WithoutUsage<
  Extract<ExplainResult, { status: "ok" | "insufficient_data" }>
>

type TakeState =
  | { status: "idle" }
  | { status: "running"; startedAt: number }
  | { status: "done"; data: ExplainData }
  | { status: "error"; error: ApiError }

/**
 * "Rocca's take": an AI summary of the proposal, on request (it costs a
 * question from the daily allowance and up to a minute on a free tier).
 * Always shown next to the moves; when AI is off it says how to turn it
 * on. Runs only when the user asks; the numbers above never depend on it.
 */
export function RoccasTake({
  scope,
  aiTier,
  enabled = true,
}: {
  scope: string
  aiTier: AiTierStatus
  /** False when the user hasn't turned AI on in Ask Rocca. */
  enabled?: boolean
}) {
  const [state, setState] = useState<TakeState>({ status: "idle" })
  // On by default: Rocca is for people new to investing.
  const [simple, setSimple] = useState(true)
  const { post, abort } = useAbortablePost()

  async function explain() {
    setState({ status: "running", startedAt: Date.now() })
    const result = readApiResult<ExplainData>(
      await post(routes.rebalanceExplain, {
        scope,
        style: simple ? "simple" : "standard",
      }),
    )
    if (result.status === "aborted") return setState({ status: "idle" })
    if (result.status === "error")
      return setState({ status: "error", error: result })
    setState({ status: "done", data: result.data })
  }

  return (
    <section
      aria-label={copy.heading}
      className="grid gap-4 rounded-xl bg-forest p-5 text-forest-foreground sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-eyebrow text-lichen uppercase">
          <SparklesIcon aria-hidden className="size-4" />
          {copy.heading}
        </p>
        <Badge className="h-6 bg-lichen/15 px-2.5 font-mono text-lichen uppercase">
          {copy.beta}
        </Badge>
      </div>

      {!enabled ? (
        <p className="text-sm text-forest-muted">{copy.off}</p>
      ) : (
        <>
          {state.status === "idle" && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                onClick={explain}
                className="press rounded-full bg-lichen text-forest hover:bg-lichen/90"
              >
                {copy.ask}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={simple}
                onClick={() => setSimple((on) => !on)}
                className={cn(
                  "rounded-full text-forest-muted hover:bg-forest-foreground/10 hover:text-forest-foreground",
                  simple && "bg-forest-foreground/10 text-forest-foreground",
                )}
              >
                <GraduationCapIcon aria-hidden />
                {copy.simple}
              </Button>
            </div>
          )}

          {state.status === "running" && (
            <WorkingSteps
              surface="forest"
              steps={aiSteps}
              notices={aiTier === "free" ? aiNotices.free : aiNotices.other}
              startedAt={state.startedAt}
              onStop={abort}
              stopNote={STOP_AI_NOTE}
            />
          )}

          {state.status === "done" && <TakeResult data={state.data} />}

          {state.status === "error" && (
            <div className="rounded-lg bg-card text-foreground">
              <FeedbackNotice error={state.error} onRetry={explain} />
            </div>
          )}

          {aiTier === "free" && state.status !== "done" && (
            <p className="text-xs text-forest-muted">{FREE_TIER_NOTE}</p>
          )}
        </>
      )}
    </section>
  )
}

function TakeResult({ data }: { data: ExplainData }) {
  if (data.status === "insufficient_data" || data.text === null) {
    return <p className="text-sm text-forest-muted">{copy.flagged}</p>
  }
  return (
    <div className="grid gap-3">
      <RichText text={data.text} className="text-sm" />
      {data.ai.waitedSeconds > 5 && (
        <p className={cn(eyebrowClass, "text-forest-muted")}>
          {copy.timing(data.ai.elapsedSeconds, data.ai.tier)}
        </p>
      )}
    </div>
  )
}
