import type { CheckupView } from "@/features/rebalance"

/** The home's steps, in order. */
export const PATH_STEPS = ["connect", "plan", "checkup", "move"] as const

export type PathStepId = (typeof PATH_STEPS)[number]

export type PathStep = { id: PathStepId; done: boolean; current: boolean }

/** How far the check-up got: not yet (or it failed), moves to make, or nothing to do. */
export type CheckupProgress = "none" | "moves" | "on_plan"

/**
 * Where the user is, from what we already know (nothing new is stored):
 * connected, plan saved, check-up run, and no moves left. Each step is done
 * on its own; the current one is the first that isn't. When everything is
 * done there's no current step.
 */
export function pathFor(input: {
  connected: boolean
  planSaved: boolean
  checkup: CheckupProgress
}): PathStep[] {
  const done: Record<PathStepId, boolean> = {
    connect: input.connected,
    plan: input.planSaved,
    checkup: input.connected && input.checkup !== "none",
    move: input.connected && input.checkup === "on_plan",
  }
  const current = PATH_STEPS.find((id) => !done[id]) ?? null
  return PATH_STEPS.map((id) => ({
    id,
    done: done[id],
    current: id === current,
  }))
}

/**
 * The path stays until the check-up has run: from there the check-up card
 * shows the move itself, and there will always be moves to make.
 */
export function pathIsOpen(steps: readonly PathStep[]): boolean {
  return steps.some((step) => step.current && step.id !== "move")
}

/** While it runs again, the path keeps the last result, so it doesn't jump back. */
export function checkupProgressOf(view: CheckupView): CheckupProgress {
  const settled = view.status === "running" ? view.previous : view
  if (settled.status !== "done" || settled.outcome.status !== "ok") {
    return "none"
  }
  return settled.outcome.checkup.proposal.trades.length > 0
    ? "moves"
    : "on_plan"
}
