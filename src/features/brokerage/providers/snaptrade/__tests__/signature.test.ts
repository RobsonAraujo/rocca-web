import { createHmac } from "node:crypto"

import { describe, expect, it } from "vitest"

import { canonicalJson, signRequest } from "../signature"

describe("canonicalJson", () => {
  it("matches the canonical string from SnapTrade's signing guide", () => {
    expect(
      canonicalJson({
        query: "clientId=YOUR_CLIENT_ID&timestamp=1715123456",
        path: "/symbols",
        content: { substring: "AAPL" },
      }),
    ).toBe(
      '{"content":{"substring":"AAPL"},"path":"/symbols","query":"clientId=YOUR_CLIENT_ID&timestamp=1715123456"}',
    )
  })

  it("sorts nested keys, keeps array order and drops undefined", () => {
    expect(
      canonicalJson({ b: [{ z: 1, a: 2 }, 3], a: { d: null, c: undefined } }),
    ).toBe('{"a":{"d":null},"b":[{"a":2,"z":1},3]}')
  })
})

describe("signRequest", () => {
  it("is the base64 HMAC-SHA256 of the canonical request", () => {
    const request = {
      content: null,
      path: "/accounts/all",
      query: "clientId=ROCCA&timestamp=1715123456&userId=u&userSecret=s",
    }
    const expected = createHmac("sha256", "consumer-key")
      .update(
        '{"content":null,"path":"/accounts/all","query":"clientId=ROCCA&timestamp=1715123456&userId=u&userSecret=s"}',
      )
      .digest("base64")

    expect(signRequest(request, "consumer-key")).toBe(expected)
  })

  it("changes with the body, the path, the query and the key", () => {
    const base = { content: { userId: "a" }, path: "/x", query: "q=1" }
    const signature = signRequest(base, "key")

    expect(signRequest({ ...base, content: { userId: "b" } }, "key")).not.toBe(
      signature,
    )
    expect(signRequest({ ...base, path: "/y" }, "key")).not.toBe(signature)
    expect(signRequest({ ...base, query: "q=2" }, "key")).not.toBe(signature)
    expect(signRequest(base, "other-key")).not.toBe(signature)
  })
})
