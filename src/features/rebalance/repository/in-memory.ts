import type { InvestmentPlan } from "../types"

import type { PlanFields, PlanRepository } from "./types"

/** For tests: plans in a Map, keyed by user id. */
export class InMemoryPlanRepository implements PlanRepository {
  private readonly plans = new Map<string, InvestmentPlan>()

  constructor(private readonly now: () => Date = () => new Date()) {}

  async find(userId: string): Promise<InvestmentPlan | null> {
    return this.plans.get(userId) ?? null
  }

  async save(userId: string, plan: PlanFields): Promise<InvestmentPlan> {
    const stored = { ...plan, updatedAt: this.now().toISOString() }
    this.plans.set(userId, stored)
    return stored
  }
}
