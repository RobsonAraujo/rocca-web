// @vitest-environment node
import { describe, expect, it } from "vitest"
import { z } from "zod"

import { readJsonBody } from "../json-body"

const schema = z.object({ scope: z.string().min(1) })

function request(body: string) {
  return new Request("http://localhost/x", { method: "POST", body })
}

describe("readJsonBody", () => {
  it("returns the validated body", async () => {
    await expect(
      readJsonBody(request('{"scope":"all"}'), schema, 100),
    ).resolves.toEqual({ scope: "all" })
  })

  it("returns null for bad JSON, a bad shape or a body over the limit", async () => {
    await expect(readJsonBody(request("nope"), schema, 100)).resolves.toBeNull()
    await expect(
      readJsonBody(request('{"scope":""}'), schema, 100),
    ).resolves.toBeNull()
    await expect(
      readJsonBody(
        request(JSON.stringify({ scope: "x".repeat(200) })),
        schema,
        100,
      ),
    ).resolves.toBeNull()
  })
})
