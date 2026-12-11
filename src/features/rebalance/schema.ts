import { z } from "zod"

import {
  ALL_ACCOUNTS,
  MAX_LOCKED,
  MAX_TARGET_NAME,
  MAX_TARGETS,
  RISK_PROFILES,
} from "./constants"
import type { InvestmentPlan } from "./types"

/** "NVDA", "BRK.B", "BF-B". Upper-cased before the check. */
export const tickerSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z][A-Z0-9.-]{0,9}$/, "Enter a ticker like NVDA or BRK.B.")

/** A ticker or a fund name the engine knows ("S&P 500", "Bonds"). */
const targetNameSchema = z
  .string()
  .trim()
  .min(1, "Enter a ticker or a fund name.")
  .max(MAX_TARGET_NAME, `Keep names under ${MAX_TARGET_NAME} characters.`)
  .regex(/^[A-Za-z0-9 .&-]+$/, "Use letters, numbers, spaces, . & or -.")

/** Whole or tenths of a percent, as typed in the form (60 = 60%). */
const percentSchema = z
  .number({ error: "Enter a percentage." })
  .gt(0, "Use more than 0%.")
  .lte(100, "Use 100% or less.")
  .refine((value) => Math.abs(value * 10 - Math.round(value * 10)) < 1e-9, {
    message: "Use at most one decimal place.",
  })

/** What the plan form sends. Percentages here, fractions in `InvestmentPlan`. */
export const planInputSchema = z
  .object({
    riskProfile: z.enum(RISK_PROFILES),
    mode: z.enum(["model", "targets"]),
    targets: z
      .array(z.object({ name: targetNameSchema, percent: percentSchema }))
      .max(MAX_TARGETS, `Use at most ${MAX_TARGETS} targets.`),
    untargetedHoldings: z.enum(["sell", "keep"]),
    /** Null: the engine's default cap. */
    maxWeightPercent: z.number().int().min(5).max(100).nullable(),
    locked: z
      .array(tickerSchema)
      .max(MAX_LOCKED, `Lock at most ${MAX_LOCKED} tickers.`),
  })
  .superRefine((plan, ctx) => {
    if (plan.mode === "targets" && plan.targets.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["targets"],
        message: "Add at least one target, or let Rocca pick the mix.",
      })
    }
    const total = plan.targets.reduce(
      (sum, target) => sum + Math.round(target.percent * 10),
      0,
    )
    if (total > 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["targets"],
        message: "Targets add up to more than 100%.",
      })
    }
    const seen = new Set<string>()
    plan.targets.forEach((target, index) => {
      const key = normalizedName(target.name)
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["targets", index, "name"],
          message: "This target is already in the list.",
        })
      }
      seen.add(key)
    })
  })

export type PlanInput = z.infer<typeof planInputSchema>

/** The plan to store, from validated form input. */
export function planFromInput(
  input: PlanInput,
): Omit<InvestmentPlan, "updatedAt"> {
  return {
    riskProfile: input.riskProfile,
    mode: input.mode,
    targets: input.targets.map((target) => ({
      name: target.name,
      // Tenths of a percent are exact at 4 decimals: 12.5% → 0.125.
      weight: Math.round(target.percent * 10) / 1000,
    })),
    untargetedHoldings: input.untargetedHoldings,
    maxWeight:
      input.maxWeightPercent === null ? null : input.maxWeightPercent / 100,
    locked: [...new Set(input.locked)],
  }
}

/** The form's starting values for a plan. */
export function inputFromPlan(plan: InvestmentPlan): PlanInput {
  return {
    riskProfile: plan.riskProfile,
    mode: plan.mode,
    targets: plan.targets.map((target) => ({
      name: target.name,
      percent: Math.round(target.weight * 1000) / 10,
    })),
    untargetedHoldings: plan.untargetedHoldings,
    maxWeightPercent:
      plan.maxWeight === null ? null : Math.round(plan.maxWeight * 100),
    locked: plan.locked,
  }
}

/** "S&P 500" and "s&p500" are the same target, as the engine reads them. */
function normalizedName(name: string): string {
  return name.toUpperCase().replace(/[^A-Z0-9&]/g, "")
}

/** Which accounts to run a proposal on: "all" or an account id. */
export const scopeSchema = z.union([
  z.literal(ALL_ACCOUNTS),
  z.string().trim().min(1).max(128),
])

export const proposalRequestSchema = z.object({ scope: scopeSchema })
