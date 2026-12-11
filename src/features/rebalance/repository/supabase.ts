import "server-only"

import type { SupabaseClient } from "@supabase/supabase-js"
import { z } from "zod"

import { RISK_PROFILES } from "../constants"
import type { InvestmentPlan } from "../types"

import type { PlanFields, PlanRepository } from "./types"

export const PLANS_TABLE = "investment_plans"

const COLUMNS =
  "risk_profile, mode, targets, untargeted_holdings, max_weight, locked, updated_at"

/** Only the part of the client this repository uses, so tests can fake it. */
export type PlanSupabaseClient = Pick<SupabaseClient, "from">

const planRowSchema = z.object({
  risk_profile: z.enum(RISK_PROFILES),
  mode: z.enum(["model", "targets"]),
  targets: z.record(z.string(), z.number()),
  untargeted_holdings: z.enum(["sell", "keep"]),
  // numeric comes back as a number or, for big values, a string.
  max_weight: z.coerce.number().nullable(),
  locked: z.array(z.string()),
  updated_at: z.string(),
})

/**
 * Reads and writes `public.investment_plans` (see supabase/migrations). The
 * client must carry the signed-in user's session, never the secret key: RLS
 * is the second check that a user only touches their own row.
 */
export class SupabasePlanRepository implements PlanRepository {
  constructor(private readonly client: PlanSupabaseClient) {}

  async find(userId: string): Promise<InvestmentPlan | null> {
    const { data, error } = await this.client
      .from(PLANS_TABLE)
      .select(COLUMNS)
      .eq("user_id", userId)
      .maybeSingle()

    if (error) {
      throw new Error(`Failed to read the plan: ${error.message}`, {
        cause: error,
      })
    }
    return data ? toPlan(planRowSchema.parse(data)) : null
  }

  async save(userId: string, plan: PlanFields): Promise<InvestmentPlan> {
    const { data, error } = await this.client
      .from(PLANS_TABLE)
      .upsert(
        {
          user_id: userId,
          risk_profile: plan.riskProfile,
          mode: plan.mode,
          targets: Object.fromEntries(
            plan.targets.map((target) => [target.name, target.weight]),
          ),
          untargeted_holdings: plan.untargetedHoldings,
          max_weight: plan.maxWeight,
          locked: plan.locked,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      )
      .select(COLUMNS)
      .single()

    if (error) {
      throw new Error(`Failed to save the plan: ${error.message}`, {
        cause: error,
      })
    }
    return toPlan(planRowSchema.parse(data))
  }
}

function toPlan(row: z.infer<typeof planRowSchema>): InvestmentPlan {
  return {
    riskProfile: row.risk_profile,
    mode: row.mode,
    // jsonb keeps no key order: biggest target first reads best.
    targets: Object.entries(row.targets)
      .map(([name, weight]) => ({ name, weight }))
      .sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name)),
    untargetedHoldings: row.untargeted_holdings,
    maxWeight: row.max_weight,
    locked: row.locked,
    updatedAt: row.updated_at,
  }
}
