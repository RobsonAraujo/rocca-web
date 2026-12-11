import { describe, expect, it } from "vitest"

import { heldTickersOf, MAX_HELD_SUGGESTIONS } from "../held-tickers"

import { account, portfolio } from "./test-utils"

const position = (symbol: string, marketValueCents: number | null) => ({
  symbol,
  description: null,
  kind: "stock" as const,
  quantity: "1",
  price: "1",
  marketValueCents,
  currency: "USD",
})

const withPositions = (...positions: ReturnType<typeof position>[]) =>
  account({
    holdings: { positions, cash: [], updatedAt: "2026-12-09T15:00:00.000Z" },
  })

describe("heldTickersOf", () => {
  it("lists each ticker once across accounts, biggest first", () => {
    const held = heldTickersOf(
      portfolio([
        withPositions(position("AAPL", 500), position("VOO", 300)),
        withPositions(position("VOO", 400), position("TSLA", null)),
      ]),
    )
    expect(held).toEqual(["VOO", "AAPL", "TSLA"])
  })

  it("skips symbols the plan wouldn't accept and accounts not loaded", () => {
    const held = heldTickersOf(
      portfolio([
        withPositions(
          position("NVDA 250117C00150000", 900),
          position("msft", 1),
        ),
        account({ holdings: null }),
      ]),
    )
    expect(held).toEqual(["MSFT"])
  })

  it("keeps the list short", () => {
    const many = Array.from({ length: 20 }, (_, i) =>
      position(`T${String(i).padStart(2, "0")}`, 100 - i),
    )
    expect(heldTickersOf(portfolio([withPositions(...many)]))).toHaveLength(
      MAX_HELD_SUGGESTIONS,
    )
  })
})
