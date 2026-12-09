import { describe, expect, it } from "vitest"

import { portfolioHighlights } from "../highlights"
import type { AccountWithHoldings, BrokeragePosition } from "../types"

import { testAccount, testConnection, testHoldings } from "./test-utils"

const position = (symbol: string, cents: number): BrokeragePosition => ({
  symbol,
  description: null,
  kind: "etf",
  quantity: "1",
  price: "1",
  marketValueCents: cents,
  currency: "USD",
})

const account = (
  overrides: Partial<AccountWithHoldings> = {},
): AccountWithHoldings => ({
  ...testAccount,
  holdings: testHoldings,
  ...overrides,
})

describe("portfolioHighlights", () => {
  it("states the cash, the largest holding and how many there are", () => {
    const highlights = portfolioHighlights({
      connections: [testConnection],
      accounts: [
        account({
          id: "a",
          holdings: {
            ...testHoldings,
            positions: [position("VTI", 600_00), position("BND", 200_00)],
            cash: [{ cents: 200_00, currency: "USD" }],
          },
        }),
        account({
          id: "b",
          holdings: {
            ...testHoldings,
            positions: [position("VTI", 0)],
            cash: [],
          },
        }),
      ],
    })

    expect(highlights.cash).toEqual({ cents: 200_00, share: 0.2 })
    expect(highlights.largest).toMatchObject({ symbol: "VTI", share: 0.6 })
    expect(highlights.holdings).toBe(2)
    expect(highlights.accounts).toBe(2)
  })

  it("says there's no cash rather than nothing when everything is invested", () => {
    const highlights = portfolioHighlights({
      connections: [testConnection],
      accounts: [
        account({
          holdings: {
            ...testHoldings,
            positions: [position("VTI", 1)],
            cash: [],
          },
        }),
      ],
    })

    expect(highlights.cash).toEqual({ cents: 0, share: 0 })
  })

  it("knows nothing when no positions loaded", () => {
    expect(
      portfolioHighlights({
        connections: [testConnection],
        accounts: [account({ holdings: null })],
      }),
    ).toEqual({ cash: null, largest: null, holdings: 0, accounts: 0 })
  })

  it("reads the paper accounts in the paper scope", () => {
    const highlights = portfolioHighlights(
      {
        connections: [testConnection],
        accounts: [account({ isPaper: true })],
      },
      "paper",
    )

    expect(highlights.largest?.symbol).toBe("AAPL")
  })
})
