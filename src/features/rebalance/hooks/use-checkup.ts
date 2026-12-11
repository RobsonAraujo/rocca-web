"use client"

import { useState } from "react"

import { routes } from "@/config/routes"
import { useAbortablePost } from "@/hooks/use-abortable-post"

import type { CheckupOutcome, CheckupState } from "../checkup"
import { ALL_ACCOUNTS } from "../constants"
import { readApiResult } from "../feedback"

export type CheckupView =
  | CheckupState
  /** `previous` comes back if the user stops waiting. */
  | { status: "running"; startedAt: number; previous: CheckupState }

/**
 * The home's check-up of every account: what the server rendered, then
 * each "Check again". The result lives in this hook only: it's never
 * stored. `runId` changes with every new result, to reset anything that
 * belongs to the old one (like "Rocca's take").
 */
export function useCheckup(initial: CheckupState) {
  const [state, setState] = useState<CheckupView>(initial)
  const [runId, setRunId] = useState(0)
  const { post, abort } = useAbortablePost()

  async function run() {
    const previous = state.status === "running" ? state.previous : state
    setState({ status: "running", startedAt: Date.now(), previous })
    const result = readApiResult<CheckupOutcome>(
      await post(routes.checkupRun, { scope: ALL_ACCOUNTS }),
    )
    if (result.status === "aborted") return setState(previous)
    setRunId((id) => id + 1)
    if (result.status === "error") {
      return setState({ status: "error", error: result })
    }
    setState({ status: "done", outcome: result.data })
  }

  return { state, runId, run, stop: abort }
}
