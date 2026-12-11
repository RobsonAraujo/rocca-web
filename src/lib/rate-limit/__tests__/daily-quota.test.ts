import { describe, expect, it, vi } from "vitest"

import {
  createInMemoryQuota,
  createSupabaseAiQuota,
  type QuotaSupabaseClient,
} from "../daily-quota"

describe("createInMemoryQuota", () => {
  it("allows the limit per user per UTC day, then refuses", async () => {
    let now = new Date("2026-12-10T23:59:00Z")
    const quota = createInMemoryQuota(2, () => now)

    await expect(quota.consume("a")).resolves.toBe(true)
    await expect(quota.consume("a")).resolves.toBe(true)
    await expect(quota.consume("a")).resolves.toBe(false)
    await expect(quota.consume("b")).resolves.toBe(true)

    now = new Date("2026-12-11T00:00:01Z")
    await expect(quota.consume("a")).resolves.toBe(true)
  })
})

describe("createSupabaseAiQuota", () => {
  it("asks the database function with the app's limit", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null })
    const quota = createSupabaseAiQuota(
      { rpc } as unknown as QuotaSupabaseClient,
      50,
    )

    await expect(quota.consume("user-1")).resolves.toBe(true)
    expect(rpc).toHaveBeenCalledWith("consume_ai_quota", {
      p_user_id: "user-1",
      p_daily_limit: 50,
    })
  })

  it("refuses when the function says so and throws on a database error", async () => {
    const refused = createSupabaseAiQuota(
      {
        rpc: vi.fn().mockResolvedValue({ data: false, error: null }),
      } as unknown as QuotaSupabaseClient,
      50,
    )
    await expect(refused.consume("u")).resolves.toBe(false)

    const failing = createSupabaseAiQuota(
      {
        rpc: vi.fn().mockResolvedValue({
          data: null,
          error: { message: "permission denied" },
        }),
      } as unknown as QuotaSupabaseClient,
      50,
    )
    await expect(failing.consume("u")).rejects.toThrow(
      /Failed to count AI usage/,
    )
  })
})
