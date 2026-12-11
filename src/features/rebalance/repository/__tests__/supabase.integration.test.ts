import type { SupabaseClient } from "@supabase/supabase-js"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import {
  assertLocalSupabase,
  createPublishableClient,
  createRunId,
} from "@test/integration/local-supabase"
import { createTestUsers } from "@test/integration/users"

import { DEFAULT_PLAN } from "../../service"
import { PLANS_TABLE, SupabasePlanRepository } from "../supabase"

/**
 * Runs against the LOCAL Supabase. Checks what unit tests can't: the
 * table's checks, and that RLS keeps each user to their own plan.
 */

const users = createTestUsers(createRunId())

describe("investment_plans on the local Supabase", () => {
  let alice: { id: string; client: SupabaseClient }
  let bob: { id: string; client: SupabaseClient }

  beforeAll(async () => {
    assertLocalSupabase()
    alice = await users.create("plan-alice")
    bob = await users.create("plan-bob")
  })

  afterAll(() => users.cleanup())

  it("saves and reads a user's own plan", async () => {
    const repository = new SupabasePlanRepository(alice.client)
    await expect(repository.find(alice.id)).resolves.toBeNull()

    const saved = await repository.save(alice.id, {
      ...DEFAULT_PLAN,
      riskProfile: "aggressive",
      mode: "targets",
      targets: [
        { name: "NVDA", weight: 0.2 },
        { name: "S&P 500", weight: 0.6 },
      ],
      maxWeight: 0.3,
      locked: ["AAPL"],
    })

    expect(saved).toMatchObject({
      riskProfile: "aggressive",
      targets: [
        { name: "S&P 500", weight: 0.6 },
        { name: "NVDA", weight: 0.2 },
      ],
      maxWeight: 0.3,
      locked: ["AAPL"],
    })
    await expect(repository.find(alice.id)).resolves.toEqual(saved)

    // Saving again replaces it.
    const again = await repository.save(alice.id, DEFAULT_PLAN)
    expect(again).toMatchObject({ riskProfile: "moderate", targets: [] })
  })

  it("hides and protects every other user's plan", async () => {
    await new SupabasePlanRepository(alice.client).save(alice.id, DEFAULT_PLAN)

    await expect(
      new SupabasePlanRepository(bob.client).find(alice.id),
    ).resolves.toBeNull()
    await expect(
      new SupabasePlanRepository(bob.client).save(alice.id, {
        ...DEFAULT_PLAN,
        locked: ["HACK"],
      }),
    ).rejects.toMatchObject({ cause: { code: "42501" } })

    const remove = await alice.client
      .from(PLANS_TABLE)
      .delete()
      .eq("user_id", alice.id)
    expect(remove.error?.code).toBe("42501")
  })

  it("refuses targets that add up to more than 100%", async () => {
    await expect(
      new SupabasePlanRepository(alice.client).save(alice.id, {
        ...DEFAULT_PLAN,
        mode: "targets",
        targets: [
          { name: "VOO", weight: 0.7 },
          { name: "BND", weight: 0.4 },
        ],
      }),
    ).rejects.toMatchObject({ cause: { code: "23514" } })
  })

  it("keeps signed-out requests out entirely", async () => {
    const read = await createPublishableClient()
      .from(PLANS_TABLE)
      .select("user_id")
      .limit(1)
    expect(read.error?.code).toBe("42501")
  })
})
