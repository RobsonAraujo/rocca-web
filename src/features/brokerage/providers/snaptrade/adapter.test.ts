import { describe, expect, it, vi } from "vitest"

import { BrokerageProviderError } from "../types"

import { createProvider } from "./adapter"
import type { SnapTradeRequest } from "./client"

const user = { providerUserId: "provider-user-1", secret: "very-secret" }
const accountId = "9a1b2c3d-4e5f-4a6b-8c7d-0e1f2a3b4c5d"
const connectionId = "0b8f5a1c-2d3e-4f50-8a9b-c1d2e3f40516"

/** Answers each request by path, like SnapTrade would (shapes from their OpenAPI spec). */
function fakeRequest(responses: Record<string, unknown>) {
  return vi.fn(async (req: SnapTradeRequest) => {
    if (!(req.path in responses)) throw new Error(`Unexpected path ${req.path}`)
    return responses[req.path]
  })
}

const positions = {
  results: [
    {
      instrument: {
        kind: "stock",
        id: "b1",
        symbol: "AAPL",
        raw_symbol: "AAPL",
        description: "Apple Inc.",
        currency: "USD",
      },
      units: "3.5",
      price: "182.31",
      cost_basis: "150.00",
      currency: "USD",
      cash_equivalent: false,
    },
    {
      instrument: {
        kind: "option",
        id: "b2",
        symbol: "AAPL  261218C00200000",
        option_type: "CALL",
        strike_price: "200",
        expiration_date: "2026-12-18",
        multiplier: "100",
        underlying: { id: "b1", symbol: "AAPL" },
      },
      units: "2",
      price: "4.15",
      currency: "USD",
    },
    {
      instrument: { kind: "mutualfund", id: "b3", symbol: "SPAXX" },
      units: "0.123456789",
      price: null,
      currency: "USD",
      cash_equivalent: true,
    },
    { instrument: { kind: "cash", code: "USD" }, units: "10", price: "1" },
    {
      instrument: { kind: "cfd", id: "b4", symbol: "XYZ" },
      units: null,
      currency: "not-a-currency",
    },
  ],
  data_freshness: { as_of: "2026-11-28T15:00:00Z" },
}

describe("SnapTrade adapter", () => {
  it("registers a user and returns only their secret", async () => {
    const request = fakeRequest({
      "/snapTrade/registerUser": {
        userId: "provider-user-1",
        userSecret: "very-secret",
      },
    })

    await expect(
      createProvider(request).registerUser("provider-user-1"),
    ).resolves.toEqual({ secret: "very-secret" })
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "POST",
        body: { userId: "provider-user-1" },
      }),
    )
  })

  it("asks for a read-only portal link that comes back to us", async () => {
    const request = fakeRequest({
      "/snapTrade/login": {
        redirectURI: "https://app.snaptrade.com/snapTrade/redeemToken?token=t",
        sessionId: "s",
      },
    })

    await expect(
      createProvider(request).createConnectionLink(user, {
        redirectUrl: "http://localhost:3000/dashboard/brokerages/callback",
        reconnectConnectionId: connectionId,
      }),
    ).resolves.toBe("https://app.snaptrade.com/snapTrade/redeemToken?token=t")
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        user,
        body: {
          connectionType: "read",
          customRedirect: "http://localhost:3000/dashboard/brokerages/callback",
          immediateRedirect: true,
          reconnect: connectionId,
        },
      }),
    )
  })

  it("never redirects to a portal link outside snaptrade.com", async () => {
    for (const redirectURI of [
      "https://evil.example.com/login",
      "http://app.snaptrade.com/insecure",
      "https://snaptrade.com.evil.example/login",
    ]) {
      const provider = createProvider(
        fakeRequest({ "/snapTrade/login": { redirectURI } }),
      )
      await expect(
        provider.createConnectionLink(user, { redirectUrl: "http://x.test" }),
      ).rejects.toMatchObject({ kind: "invalid_response" })
    }
  })

  it("maps connections, with safe defaults for missing fields", async () => {
    const provider = createProvider(
      fakeRequest({
        "/authorizations": [
          {
            id: connectionId,
            type: "read",
            disabled: true,
            brokerage: {
              name: "Robinhood",
              display_name: "Robinhood",
              aws_s3_logo_url: "https://cdn.example.com/rh.png",
              aws_s3_square_logo_url: null,
              maintenance_mode: false,
              is_degraded: true,
            },
          },
          { id: "c2" },
        ],
      }),
    )

    await expect(provider.listConnections(user)).resolves.toEqual([
      {
        id: connectionId,
        brokerageName: "Robinhood",
        logoUrl: "https://cdn.example.com/rh.png",
        disabled: true,
        degraded: true,
      },
      {
        id: "c2",
        brokerageName: "Brokerage",
        logoUrl: null,
        disabled: false,
        degraded: false,
      },
    ])
  })

  it("lists open investment accounts with their exact value", async () => {
    const investment = {
      kind: "investment",
      id: accountId,
      connection_id: connectionId,
      status: "open",
      display_name: "Individual",
      masked_account_number: "****8443",
      is_paper: false,
      sync_status: {},
      net_value: { amount: 84213.55, currency: "USD" },
    }
    const provider = createProvider(
      fakeRequest({
        "/accounts/all": {
          results: [
            investment,
            { ...investment, id: "closed", status: "closed" },
            { ...investment, id: "archived", status: "archived" },
            { kind: "deposit", id: "checking", connection_id: connectionId },
            {
              ...investment,
              id: "paper",
              status: undefined,
              display_name: null,
              is_paper: true,
              net_value: null,
            },
          ],
        },
      }),
    )

    await expect(provider.listAccounts(user)).resolves.toEqual([
      {
        id: accountId,
        connectionId,
        name: "Individual",
        maskedNumber: "****8443",
        isPaper: false,
        totalValue: { cents: 8421355, currency: "USD" },
      },
      {
        id: "paper",
        connectionId,
        name: null,
        maskedNumber: "****8443",
        isPaper: true,
        totalValue: null,
      },
    ])
  })

  it("values positions exactly and reports cash once, from the balances", async () => {
    const request = fakeRequest({
      [`/accounts/${accountId}/balances`]: [
        { currency: { id: "x", code: "USD", name: "US Dollar" }, cash: 596.47 },
        { currency: { code: "CAD" }, cash: null },
      ],
      [`/accounts/${accountId}/positions/all`]: positions,
    })

    const holdings = await createProvider(request).getAccountHoldings(
      user,
      accountId,
    )

    expect(holdings.cash).toEqual([{ cents: 59647, currency: "USD" }])
    expect(holdings.updatedAt).toBe("2026-11-28T15:00:00.000Z")
    expect(holdings.positions).toEqual([
      {
        symbol: "AAPL",
        description: "Apple Inc.",
        kind: "stock",
        quantity: "3.5",
        price: "182.31",
        marketValueCents: 63809,
        currency: "USD",
      },
      {
        symbol: "AAPL  261218C00200000",
        description: null,
        kind: "option",
        quantity: "2",
        price: "4.15",
        // 2 contracts × $4.15 × 100 shares each.
        marketValueCents: 83000,
        currency: "USD",
      },
      {
        symbol: "SPAXX",
        description: null,
        kind: "fund",
        quantity: "0.123456789",
        price: null,
        marketValueCents: null,
        currency: "USD",
      },
      {
        symbol: "XYZ",
        description: null,
        kind: "other",
        quantity: null,
        price: null,
        marketValueCents: null,
        currency: null,
      },
    ])
  })

  it("rejects a malformed response without echoing its values", async () => {
    const provider = createProvider(
      fakeRequest({
        [`/accounts/${accountId}/balances`]: [],
        [`/accounts/${accountId}/positions/all`]: {
          ...positions,
          results: [{ instrument: { kind: "stock" }, units: "12,5 secret" }],
        },
      }),
    )

    const error = await provider
      .getAccountHoldings(user, accountId)
      .catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(BrokerageProviderError)
    expect((error as BrokerageProviderError).kind).toBe("invalid_response")
    expect(
      JSON.stringify((error as BrokerageProviderError).cause),
    ).not.toContain("secret")
  })

  it("encodes ids in paths", async () => {
    const request = fakeRequest({ "/connection/a%2Fb%3Fc": {} })

    await createProvider(request).removeConnection(user, "a/b?c")

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "DELETE",
        path: "/connection/a%2Fb%3Fc",
      }),
    )
  })

  it("deletes a user by id alone", async () => {
    const request = fakeRequest({
      "/snapTrade/deleteUser": { status: "deleted" },
    })

    await createProvider(request).deleteUser("provider-user-1")

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "DELETE",
        query: { userId: "provider-user-1" },
      }),
    )
    expect(request.mock.calls[0]?.[0]).not.toHaveProperty("user")
  })
})
