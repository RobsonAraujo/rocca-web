import { afterEach, describe, expect, it, vi } from "vitest"

import { BrokerageProviderError } from "@/features/brokerage/providers/types"

import { createSnapTradeClient } from "../client"
import { signRequest } from "../signature"

const user = { providerUserId: "provider-user-1", secret: "very-secret" }
const NOW = 1_715_123_456_000

function jsonResponse(
  body: unknown,
  init: { status?: number; headers?: Record<string, string> } = {},
) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json", ...init.headers },
  })
}

function setup(response: Response | (() => Promise<Response>)) {
  const fetch = vi.fn(async () =>
    typeof response === "function" ? response() : response,
  )
  const request = createSnapTradeClient({
    clientId: "ROCCA-TEST",
    consumerKey: "consumer-key",
    fetch,
    now: () => NOW,
    baseUrl: "https://api.example.test",
  })
  return { fetch, request }
}

function sentRequest(fetch: ReturnType<typeof setup>["fetch"]) {
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
  return { url: new URL(url), init, headers: new Headers(init.headers) }
}

async function caught(promise: Promise<unknown>) {
  const error = await promise.catch((reason: unknown) => reason)
  expect(error).toBeInstanceOf(BrokerageProviderError)
  return error as BrokerageProviderError
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe("createSnapTradeClient", () => {
  it("signs a user-scoped GET with the exact query it sends", async () => {
    const { fetch, request } = setup(jsonResponse([{ id: "a" }]))

    await expect(
      request({
        operation: "listConnections",
        method: "GET",
        path: "/authorizations",
        user,
      }),
    ).resolves.toEqual([{ id: "a" }])

    const { url, init, headers } = sentRequest(fetch)
    expect(url.pathname).toBe("/authorizations")
    expect(url.search).toBe(
      "?clientId=ROCCA-TEST&timestamp=1715123456&userId=provider-user-1&userSecret=very-secret",
    )
    expect(init.method).toBe("GET")
    expect(init.body).toBeUndefined()
    expect(headers.has("content-type")).toBe(false)
    expect(headers.get("signature")).toBe(
      signRequest(
        {
          content: null,
          path: "/authorizations",
          query: url.search.slice(1),
        },
        "consumer-key",
      ),
    )
  })

  it("sends the body as the same canonical JSON it signs", async () => {
    const { fetch, request } = setup(jsonResponse({ userSecret: "s" }))

    await request({
      operation: "registerUser",
      method: "POST",
      path: "/snapTrade/registerUser",
      body: { userId: "provider-user-1", extra: undefined },
    })

    const { url, init, headers } = sentRequest(fetch)
    expect(init.body).toBe('{"userId":"provider-user-1"}')
    expect(headers.get("content-type")).toBe("application/json")
    expect(headers.get("signature")).toBe(
      signRequest(
        {
          content: { userId: "provider-user-1" },
          path: "/snapTrade/registerUser",
          query: url.search.slice(1),
        },
        "consumer-key",
      ),
    )
  })

  it("maps HTTP errors to safe provider errors, without the URL or secret", async () => {
    const { request } = setup(
      jsonResponse(
        {
          default_detail: "Unable to verify signature sent",
          default_code: 1076,
        },
        { status: 401, headers: { "x-request-id": "req-123" } },
      ),
    )

    const error = await caught(
      request({
        operation: "listAccounts",
        method: "GET",
        path: "/accounts/all",
        user,
      }),
    )

    expect(error.toLog()).toEqual({
      kind: "unauthorized",
      status: 401,
      code: "1076",
      requestId: "req-123",
    })
    expect(error.message).toBe("SnapTrade listAccounts failed with HTTP 401")
    expect(
      JSON.stringify({ message: error.message, cause: error.cause }),
    ).not.toContain("very-secret")
  })

  it.each([
    [429, "rate_limited"],
    [503, "unavailable"],
    [404, "not_found"],
    [400, "rejected"],
    [403, "unauthorized"],
  ] as const)("maps HTTP %i to %s", async (status, kind) => {
    const { request } = setup(jsonResponse({}, { status }))

    const error = await caught(
      request({ operation: "op", method: "GET", path: "/x" }),
    )
    expect(error.kind).toBe(kind)
  })

  it("reports a network failure without the request URL", async () => {
    const { request } = setup(async () => {
      throw new TypeError(
        "fetch failed: https://api.example.test/x?userSecret=very-secret",
      )
    })

    const error = await caught(
      request({ operation: "op", method: "GET", path: "/x", user }),
    )

    expect(error.kind).toBe("network")
    expect(
      JSON.stringify({ message: error.message, cause: error.cause }),
    ).not.toContain("very-secret")
  })

  it("rejects a success that isn't JSON", async () => {
    const { request } = setup(
      new Response("<html>oops</html>", { status: 200 }),
    )

    const error = await caught(
      request({ operation: "op", method: "GET", path: "/x" }),
    )
    expect(error.kind).toBe("invalid_response")
  })

  it("warns when the shared rate limit is running low", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const { request } = setup(
      jsonResponse([], { headers: { "x-ratelimit-remaining": "12" } }),
    )

    await request({ operation: "listConnections", method: "GET", path: "/x" })

    expect(warn).toHaveBeenCalledWith(
      "[brokerage] SnapTrade rate limit low after listConnections: 12 requests left this minute",
    )
  })
})
