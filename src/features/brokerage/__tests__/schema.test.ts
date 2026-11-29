import { describe, expect, it } from "vitest"

import { startConnectionSchema } from "../schema"

const connectionId = "0b8f5a1c-2d3e-4f50-8a9b-c1d2e3f40516"

describe("startConnectionSchema", () => {
  it("reads a ticked checkbox and a connection to repair", () => {
    expect(
      startConnectionSchema.parse({ agree: "on", reconnect: connectionId }),
    ).toEqual({ agree: "on", reconnect: connectionId })
  })

  it("treats absent and empty fields as not given", () => {
    expect(startConnectionSchema.parse({ agree: null, reconnect: "" })).toEqual(
      {},
    )
  })

  it("rejects anything else", () => {
    expect(startConnectionSchema.safeParse({ agree: "yes" }).success).toBe(
      false,
    )
    expect(
      startConnectionSchema.safeParse({ reconnect: "../../authorizations" })
        .success,
    ).toBe(false)
  })
})
