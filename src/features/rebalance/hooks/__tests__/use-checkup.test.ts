import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { checkupFixture } from "@/features/rebalance/__tests__/test-utils"

import { toCheckup } from "../../checkup"
import { useCheckup } from "../use-checkup"

const fetchMock = vi.fn()

beforeEach(() => vi.stubGlobal("fetch", fetchMock))
afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

const outcome = toCheckup(checkupFixture(), {
  leftOut: [],
  accountsLeftOut: 0,
})

describe("useCheckup", () => {
  it("starts from what the server rendered and checks every account again", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "ok", data: outcome })),
    )
    const { result } = renderHook(() => useCheckup({ status: "waiting" }))
    expect(result.current.state).toEqual({ status: "waiting" })

    await act(() => result.current.run())

    // As it came over the wire.
    expect(result.current.state).toEqual({
      status: "done",
      outcome: JSON.parse(JSON.stringify(outcome)),
    })
    expect(result.current.runId).toBe(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe("/dashboard/checkup/run")
    expect(JSON.parse(String(init.body))).toEqual({ scope: "all" })
  })

  it("keeps the error code only", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: "error",
          code: "timeout",
          retryAfterSeconds: null,
        }),
        { status: 504 },
      ),
    )
    const { result } = renderHook(() => useCheckup({ status: "waiting" }))

    await act(() => result.current.run())

    expect(result.current.state).toEqual({
      status: "error",
      error: { status: "error", code: "timeout", retryAfterSeconds: null },
    })
  })

  it("goes back to the last result when the user stops waiting", async () => {
    fetchMock.mockImplementationOnce(
      (_url: string, init: RequestInit) =>
        new Promise((_, reject) => {
          init.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          )
        }),
    )
    const initial = { status: "done" as const, outcome }
    const { result } = renderHook(() => useCheckup(initial))

    let running: Promise<void> | undefined
    act(() => {
      running = result.current.run()
    })
    expect(result.current.state).toMatchObject({
      status: "running",
      previous: initial,
    })
    await act(async () => {
      result.current.stop()
      await running
    })

    expect(result.current.state).toEqual(initial)
    expect(result.current.runId).toBe(0)
  })
})
