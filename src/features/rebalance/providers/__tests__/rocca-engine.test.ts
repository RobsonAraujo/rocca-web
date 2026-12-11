import { describe, expect, it, vi } from "vitest"

import {
  aiMeta,
  recommendationFixture,
} from "@/features/rebalance/__tests__/test-utils"

import { aiMetaSchema } from "../engine-schemas"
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
  it("posts the portfolio with the API key and no AI for a proposal", async () => {
    const { engine, fetch } = engineAnswering(recommendationFixture())

    const out = await engine.propose(input)

    expect(out.status).toBe("ok")
    const [url, init] = fetch.mock.calls[0] ?? []
    expect(url).toBe("http://127.0.0.1:8000/recommendations")
    expect(init?.method).toBe("POST")
    expect(new Headers(init?.headers).get("X-API-Key")).toBe(
      "test-key-0123456789",
    )
    expect(JSON.parse(String(init?.body))).toMatchObject({
      explain: false,
      positions: input.positions,
    })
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
      const error = await engine.propose(input).catch((e: unknown) => e)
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
      createRoccaEngine({ ...config, fetch: timeout }).propose(input),
    ).rejects.toMatchObject({ kind: "timeout" })
    await expect(
      createRoccaEngine({ ...config, fetch: down }).propose(input),
    ).rejects.toMatchObject({ kind: "unavailable" })
  })

  it("rejects an unexpected response without quoting any of it", async () => {
    const { engine } = engineAnswering({
      status: "ok",
      trades: [{ ticker: "NVDA", action: "HODL" }],
    })

    const error = await engine.propose(input).catch((e: unknown) => e)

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
