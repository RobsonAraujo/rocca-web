import { readFileSync } from "node:fs"
import { join } from "node:path"

import { vi } from "vitest"

import type { AccountWithHoldings, Portfolio } from "@/features/brokerage"

import {
  checkupSchema,
  type EngineCheckup,
  type EngineRecommendation,
  recommendationSchema,
} from "../providers/engine-schemas"
import type { PortfolioEngine } from "../providers/types"
import { InMemoryPlanRepository } from "../repository/in-memory"
import type { PortfolioRead, RebalanceDeps } from "../service"

export const testUserId = "5b1c8d2e-3f4a-4b5c-8d9e-0f1a2b3c4d5e"

/** The engine's answer for its quickstart sample (rocca-engine/quickstart_output.json). */
export function recommendationFixture(): EngineRecommendation {
  const json: unknown = JSON.parse(
    readFileSync(join(__dirname, "fixtures", "recommendation.json"), "utf8"),
  )
  return recommendationSchema.parse(json)
}

/**
 * The engine's check-up of that same sample: two things that need
 * attention and one worth knowing, with the recommendation inside.
 */
export function checkupFixture(
  overrides: Record<string, unknown> = {},
): EngineCheckup {
  return checkupSchema.parse({
    status: "ok",
    level: "needs_attention",
    insights: [
      {
        code: "risk_above_plan",
        severity: "attention",
        params: { current_vol: 0.3003, plan_vol: 0.2163 },
      },
      {
        code: "concentrated",
        severity: "attention",
        params: {
          ticker: "NVDA",
          weight: 0.3019,
          risk_share: 0.4153,
          cap: 0.25,
          cap_is_yours: true,
        },
      },
      {
        code: "high_cash",
        severity: "info",
        params: { cash_weight: 0.2251, plan_cash_weight: 0.0649 },
      },
    ],
    recommendation: recommendationFixture(),
    ...overrides,
  })
}

export function account(
  overrides: Partial<AccountWithHoldings> = {},
): AccountWithHoldings {
  return {
    id: "acc-real",
    connectionId: "conn-1",
    name: "Individual",
    maskedNumber: "****8443",
    isPaper: false,
    holdingsSynced: true,
    totalValue: { cents: 1_000_000, currency: "USD" },
    holdings: {
      positions: [
        {
          symbol: "NVDA",
          description: "NVIDIA",
          kind: "stock",
          quantity: "10.5",
          price: "201.15",
          marketValueCents: 211208,
          currency: "USD",
        },
        {
          symbol: "BTC",
          description: "Bitcoin",
          kind: "crypto",
          quantity: "0.01",
          price: "90000",
          marketValueCents: 90000,
          currency: "USD",
        },
      ],
      cash: [
        { cents: 150_025, currency: "USD" },
        { cents: 5_000, currency: "CAD" },
      ],
      updatedAt: "2026-12-09T15:00:00.000Z",
    },
    ...overrides,
  }
}

export function portfolio(
  accounts: AccountWithHoldings[] = [account()],
): Portfolio {
  return {
    connections: [
      {
        id: "conn-1",
        createdAt: null,
        brokerageName: "Robinhood",
        logoUrl: null,
        disabled: false,
        degraded: false,
      },
    ],
    accounts,
  }
}

/** An engine whose every method is a spy; `overrides` sets what they do. */
export function fakeEngine(overrides: Partial<PortfolioEngine> = {}) {
  return {
    checkup: vi.fn<PortfolioEngine["checkup"]>(
      overrides.checkup ?? (async () => checkupFixture()),
    ),
    explain: vi.fn<PortfolioEngine["explain"]>(overrides.explain),
    chat: vi.fn<PortfolioEngine["chat"]>(overrides.chat),
    health: vi.fn<PortfolioEngine["health"]>(
      overrides.health ?? (async () => ({ ai_tier: "free" as const })),
    ),
  }
}

export function testDeps(
  read: PortfolioRead | (() => Promise<PortfolioRead>) = {
    status: "ok",
    portfolio: portfolio(),
  },
  engine = fakeEngine(),
): RebalanceDeps & { engine: ReturnType<typeof fakeEngine> } {
  return {
    readPortfolio: typeof read === "function" ? read : async () => read,
    plans: new InMemoryPlanRepository(() => new Date("2026-12-10T12:00:00Z")),
    engine,
  }
}

export const aiMeta = {
  provider: "groq",
  model: "openai/gpt-oss-120b",
  tier: "free" as const,
  waited_seconds: 12.4,
  elapsed_seconds: 14.6,
  input_tokens: 2051,
  output_tokens: 187,
}

/** What `aiMeta` becomes in the per-user token log. */
export const aiUsage = {
  provider: "groq",
  model: "openai/gpt-oss-120b",
  inputTokens: 2051,
  outputTokens: 187,
}
