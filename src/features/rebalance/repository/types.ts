import type { InvestmentPlan } from "../types"

export type PlanFields = Omit<InvestmentPlan, "updatedAt">

export interface PlanRepository {
  /**
   * The user's saved plan, or null when they haven't saved one. The Supabase
   * implementation reads with the user's JWT, so RLS returns nothing for
   * anyone else's id.
   */
  find(userId: string): Promise<InvestmentPlan | null>
  /** Creates or replaces the user's plan and returns it as stored. */
  save(userId: string, plan: PlanFields): Promise<InvestmentPlan>
}
