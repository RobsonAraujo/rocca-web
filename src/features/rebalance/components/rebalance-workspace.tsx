"use client"

import { ScaleIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { eyebrowClass } from "@/components/product/section-heading"
import { WorkingSteps } from "@/components/product/working-steps"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { routes } from "@/config/routes"
import { useAbortablePost } from "@/hooks/use-abortable-post"
import { formatMoneyRounded } from "@/lib/money"

import { ALL_ACCOUNTS } from "../constants"
import { rebalanceContent as copy } from "../content"
import { type ApiError, readApiResult } from "../feedback"
import type { ProposalOutcome } from "../proposal"
import type { AiTierStatus, ScopeOption } from "../types"

import { FeedbackNotice } from "./feedback-notice"
import { CoverageNotice, ProposalView } from "./proposal-view"
import { ProposalSkeleton } from "./proposal-skeleton"
import { RoccasTake } from "./roccas-take"

type RunState =
  | { status: "idle" }
  | { status: "running"; startedAt: number }
  /** `runId` resets "Rocca's take" for each new run. */
  | { status: "done"; outcome: ProposalOutcome; scope: string; runId: number }
  | { status: "error"; error: ApiError }

/**
 * Where the user runs a proposal: pick the accounts, run, read the result.
 * Nothing runs until they click (docs/snaptrade-rules.md, rule 5) and the
 * result lives in this component only: it's never stored.
 */
export function RebalanceWorkspace({
  scopes,
  planSummary,
  aiOn,
  aiTier,
}: {
  scopes: readonly ScopeOption[]
  planSummary: string
  aiOn: boolean
  aiTier: AiTierStatus
}) {
  const [scope, setScope] = useState<string>(ALL_ACCOUNTS)
  const [state, setState] = useState<RunState>({ status: "idle" })
  const { post, abort } = useAbortablePost()

  async function run() {
    const startedAt = Date.now()
    setState({ status: "running", startedAt })
    const result = readApiResult<ProposalOutcome>(
      await post(routes.rebalanceRun, { scope }),
    )
    if (result.status === "aborted") return setState({ status: "idle" })
    if (result.status === "error")
      return setState({ status: "error", error: result })
    setState({ status: "done", outcome: result.data, scope, runId: startedAt })
  }

  const items = scopes.map((option) => ({
    value: option.value,
    label: option.label,
  }))
  const running = state.status === "running"

  return (
    <div className="grid gap-10">
      <div className="grid gap-4 border-t border-foreground pt-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid gap-1.5">
            <span className={eyebrowClass}>{copy.scopeLabel}</span>
            <Select
              items={items}
              value={scope}
              onValueChange={(value) => value && setScope(value)}
              disabled={running}
            >
              <SelectTrigger
                aria-label={copy.scopeLabel}
                className="h-11 min-w-64 rounded-xl px-3.5"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {scopes.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                    {option.valueCents !== null && (
                      <span className="text-muted-foreground tabular-nums">
                        {formatMoneyRounded(option.valueCents, "USD")}
                      </span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            size="lg"
            onClick={run}
            disabled={running}
            className="h-11 press px-5"
          >
            <ScaleIcon aria-hidden />
            {state.status === "done" ? copy.runAgain : copy.run}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            {copy.plan.label}:
          </span>{" "}
          {planSummary} ·{" "}
          <Link
            href={routes.plan}
            className="text-brand underline-offset-4 hover:underline"
          >
            {copy.plan.edit}
          </Link>
        </p>
        <p className="text-xs text-muted-foreground">{copy.nothingTraded}</p>
      </div>

      {state.status === "idle" && (
        <div className="grid max-w-prose gap-2">
          <p className="text-card-title">{copy.idle.title}</p>
          <p className="text-sm text-pretty text-muted-foreground">
            {copy.idle.body}
          </p>
        </div>
      )}

      {state.status === "running" && (
        <div className="grid gap-8" aria-busy="true">
          <WorkingSteps
            steps={copy.proposeSteps}
            notices={copy.proposeNotices}
            startedAt={state.startedAt}
            onStop={abort}
            className="max-w-md"
          />
          <ProposalSkeleton />
        </div>
      )}

      {state.status === "error" && (
        <FeedbackNotice error={state.error} onRetry={run} />
      )}

      {state.status === "done" &&
        state.outcome.status === "insufficient_data" && (
          <div className="grid gap-4">
            <div className="grid max-w-prose gap-2">
              <p className="text-card-title">{copy.insufficient.title}</p>
              <p className="text-sm text-muted-foreground">
                {copy.insufficient.body}
              </p>
            </div>
            <CoverageNotice coverage={state.outcome.coverage} />
          </div>
        )}

      {state.status === "done" && state.outcome.status === "ok" && (
        <ProposalView
          proposal={state.outcome.proposal}
          take={
            aiOn ? (
              <RoccasTake
                key={state.runId}
                scope={state.scope}
                aiTier={aiTier}
              />
            ) : null
          }
        />
      )}
    </div>
  )
}
