"use server"

import { verifySession } from "@/lib/auth/session"

import { planContent as copy } from "./content"
import { getPlanRepository } from "./repository"
import { planFromInput, planInputSchema } from "./schema"
import { savePlan } from "./service"
import type { InvestmentPlan } from "./types"

export type SavePlanState =
  | { status: "saved"; plan: InvestmentPlan }
  | {
      status: "error"
      message: string
      /** Messages by field path, e.g. "targets.1.name". */
      fieldErrors: Record<string, string>
    }

/**
 * Saves the signed-in user's plan. A public endpoint: the session is checked
 * and every field validated here; RLS keeps the write to the user's own row.
 */
export async function savePlanAction(input: unknown): Promise<SavePlanState> {
  const user = await verifySession()
  if (!user) return failed(copy.errors.signedOut)

  const parsed = planInputSchema.safeParse(input)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const path = issue.path.join(".")
      fieldErrors[path] ??= issue.message
    }
    return failed(copy.errors.invalid, fieldErrors)
  }

  try {
    const plan = await savePlan(user.id, planFromInput(parsed.data), {
      plans: await getPlanRepository(),
    })
    return { status: "saved", plan }
  } catch (error) {
    console.error("[rebalance] Couldn't save the plan", {
      name: error instanceof Error ? error.name : typeof error,
      message: error instanceof Error ? error.message : undefined,
    })
    return failed(copy.errors.generic)
  }
}

function failed(
  message: string,
  fieldErrors: Record<string, string> = {},
): SavePlanState {
  return { status: "error", message, fieldErrors }
}
