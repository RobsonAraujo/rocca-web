import { describe, expect, it, vi } from "vitest"

import {
  aiMeta,
  checkupFixture,
  recommendationFixture,
} from "@/features/rebalance/__tests__/test-utils"

import { aiMetaSchema, checkupSchema } from "../engine-schemas"
import { createRoccaEngine } from "../rocca-engine"
import { EngineError, type EngineInput } from "../types"

const input: EngineInput = {
  positions: {
    results: [
      {
        instrument: { symbol: "NVDA", kind: "stock", currency: "USD" },
        units: "10",
        price: "201.15",
        currency: "USD",
      },
    ],
  },
  balances: [{ currency: { code: "USD" }, cash: 1500 }],
  preferences: {
    risk_profile: "moderate",
    targets: {},
    untargeted_holdings: "sell",
    locked: [],
  },
}

function engineAnswering(body: unknown, status = 200) {
  const fetch = vi.fn<typeof globalThis.fetch>(
    async () =>
      new Response(typeof body === "string" ? body : JSON.stringify(body), {
        status,
      }),
  )
  const engine = createRoccaEngine({
    baseUrl: "http://127.0.0.1:8000/",
    apiKey: "test-key-0123456789",
    fetch,
  })
  return { engine, fetch }
}

describe("createRoccaEngine", () => {
  it("posts the portfolio with the API key, and no AI options, for a check-up", async () => {
    const { engine, fetch } = engineAnswering(checkupFixture())

    const out = await engine.checkup(input)

    expect(out).toMatchObject({ status: "ok", level: "needs_attention" })
    expect(out.insights.map((insight) => insight.code)).toEqual([
      "risk_above_plan",
      "concentrated",
      "high_cash",
    ])
    expect(out.recommendation.trades).toHaveLength(5)
    const [url, init] = fetch.mock.calls[0] ?? []
    expect(url).toBe("http://127.0.0.1:8000/checkup")
    expect(init?.method).toBe("POST")
    expect(new Headers(init?.headers).get("X-API-Key")).toBe(
      "test-key-0123456789",
    )
    const body: unknown = JSON.parse(String(init?.body))
    expect(body).toEqual(input)
  })

  it("drops a check-up insight it can't read, and keeps the rest", () => {
    const parsed = checkupSchema.parse({
      ...checkupFixture(),
      insights: [
        { code: "tax_loss_harvest", severity: "info", params: { x: 1 } },
        {
          code: "high_cash",
          severity: "info",
          params: { cash_weight: "lots", plan_cash_weight: 0.06 },
        },
        { code: "on_plan", severity: "ok" },
      ],
    })
    expect(parsed.insights).toEqual([{ code: "on_plan", severity: "ok" }])
  })

  it("refuses a check-up with an unknown level or no recommendation", () => {
    const valid = checkupFixture()
    expect(checkupSchema.safeParse({ ...valid, level: "panic" }).success).toBe(
      false,
    )
    const { recommendation, ...withoutIt } = valid
    expect(recommendation.status).toBe("ok")
    expect(checkupSchema.safeParse(withoutIt).success).toBe(false)
  })

  it("splits an explained proposal into the numbers and the AI text", async () => {
    const { engine, fetch } = engineAnswering({
      ...recommendationFixture(),
      client_explanation: "Text",
      client_explanation_checks: {
        missing_traded_tickers: [],
        unknown_tickers_mentioned: [],
        forbidden_phrases: [],
        has_disclaimer: true,
        word_count: 1,
      },
      ai: aiMeta,
    })

    const { recommendation, explanation } = await engine.explain(
      input,
      "simple",
    )

    expect(recommendation.trades).toHaveLength(5)
    expect(explanation).toMatchObject({
      text: "Text",
      ai: { tier: "free", input_tokens: 2051, output_tokens: 187 },
    })
    expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toMatchObject({
      explain: true,
      explain_style: "simple",
    })
  })

  it("accepts AI metadata without token counts (an older engine, or a provider that doesn't report them)", () => {
    const { input_tokens, output_tokens, ...older } = aiMeta
    expect([input_tokens, output_tokens]).toEqual([2051, 187])
    expect(aiMetaSchema.safeParse(older).success).toBe(true)
    expect(
      aiMetaSchema.safeParse({ ...aiMeta, input_tokens: null }).success,
    ).toBe(true)
    expect(
      aiMetaSchema.safeParse({ ...aiMeta, output_tokens: -1 }).success,
    ).toBe(false)
  })

  it("maps the engine's error codes, with the provider's wait", async () => {
    const cases = [
      [
        { detail: "x", code: "ai_rate_limited", retry_after_seconds: 42 },
        502,
        "ai_rate_limited",
      ],
      [{ detail: "x", code: "prices_missing" }, 409, "prices_missing"],
      [{ detail: "x", code: "ai_not_configured" }, 502, "ai_not_configured"],
      [{ detail: "x", code: "unauthorized" }, 401, "unauthorized"],
      ["<html>Bad gateway</html>", 502, "unavailable"],
    ] as const
    for (const [body, status, kind] of cases) {
      const { engine } = engineAnswering(body, status)
      const error = await engine.checkup(input).catch((e: unknown) => e)
      expect(error).toBeInstanceOf(EngineError)
      expect(error).toMatchObject({ kind })
      if (kind === "ai_rate_limited")
        expect(error).toMatchObject({ retryAfterSeconds: 42 })
    }
  })

  it("tells a timeout from no answer at all", async () => {
    const timeout = vi.fn<typeof globalThis.fetch>(async () => {
      throw new DOMException("The operation timed out.", "TimeoutError")
    })
    const down = vi.fn<typeof globalThis.fetch>(async () => {
      throw new TypeError("fetch failed")
    })
    const config = { baseUrl: "http://127.0.0.1:8000", apiKey: "k".repeat(16) }

    await expect(
      createRoccaEngine({ ...config, fetch: timeout }).checkup(input),
    ).rejects.toMatchObject({ kind: "timeout" })
    await expect(
      createRoccaEngine({ ...config, fetch: down }).checkup(input),
    ).rejects.toMatchObject({ kind: "unavailable" })
  })

  it("rejects an unexpected response without quoting any of it", async () => {
    const { engine } = engineAnswering({
      status: "ok",
      level: "on_track",
      insights: [],
      recommendation: {
        status: "ok",
        trades: [{ ticker: "NVDA", action: "HODL" }],
      },
    })

    const error = await engine.checkup(input).catch((e: unknown) => e)

    expect(error).toMatchObject({ kind: "invalid_response" })
    expect(String((error as Error).message)).not.toContain("NVDA")
    expect(JSON.stringify((error as EngineError).toLog())).not.toContain("NVDA")
  })

  it("reads the AI tier from /health", async () => {
    const { engine, fetch } = engineAnswering({
      status: "ok",
      ai: "groq",
      ai_tier: "free",
      massive_key_set: true,
      prices: {},
    })
    await expect(engine.health()).resolves.toEqual({ ai_tier: "free" })
    expect(fetch.mock.calls[0]?.[1]?.method).toBe("GET")
  })
})
