import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EVENT_POLL } from "@/features/brokerage/constants"

import { useRefreshOnEvents } from "../use-refresh-on-events"

const { router } = vi.hoisted(() => ({ router: { refresh: vi.fn() } }))
vi.mock("next/navigation", () => ({ useRouter: () => router }))

let version: string | null = "v1"
const fetchMock = vi.fn(async () => ({
  ok: true,
  json: async () => ({ version }),
}))

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

function setVisibility(state: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal("fetch", fetchMock)
  version = "v1"
  setVisibility("visible")
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe("useRefreshOnEvents", () => {
  it("refreshes once each time a new event arrives", async () => {
    renderHook(() => useRefreshOnEvents({ active: true, since: "v1" }))

    await advance(EVENT_POLL.intervalMs)
    expect(fetchMock).toHaveBeenCalledWith(
      "/dashboard/brokerages/status",
      expect.objectContaining({ cache: "no-store" }),
    )
    expect(router.refresh).not.toHaveBeenCalled()

    version = "v2"
    await advance(EVENT_POLL.intervalMs)
    expect(router.refresh).toHaveBeenCalledTimes(1)

    await advance(EVENT_POLL.intervalMs)
    expect(router.refresh).toHaveBeenCalledTimes(1)
  })

  it("also refreshes at the fallback times, in case webhooks can't reach us", async () => {
    renderHook(() => useRefreshOnEvents({ active: true, since: "v1" }))

    await advance(EVENT_POLL.fallbackRefreshAtMs[0])
    expect(router.refresh).toHaveBeenCalledTimes(1)
    await advance(
      EVENT_POLL.fallbackRefreshAtMs[1] - EVENT_POLL.fallbackRefreshAtMs[0],
    )
    expect(router.refresh).toHaveBeenCalledTimes(2)
  })

  it("gives up after the timeout and stops asking", async () => {
    const { result } = renderHook(() =>
      useRefreshOnEvents({ active: true, since: "v1" }),
    )
    expect(result.current.timedOut).toBe(false)

    await advance(EVENT_POLL.timeoutMs)
    expect(result.current.timedOut).toBe(true)

    const calls = fetchMock.mock.calls.length
    await advance(EVENT_POLL.intervalMs * 3)
    expect(fetchMock).toHaveBeenCalledTimes(calls)
  })

  it("does nothing while inactive", async () => {
    renderHook(() => useRefreshOnEvents({ active: false, since: "v1" }))

    await advance(EVENT_POLL.timeoutMs)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(router.refresh).not.toHaveBeenCalled()
  })

  it("doesn't ask while the tab is hidden", async () => {
    setVisibility("hidden")
    renderHook(() => useRefreshOnEvents({ active: true, since: "v1" }))

    await advance(EVENT_POLL.intervalMs * 2)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("shrugs off a failed or unreadable answer", async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ version: "ignored" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new SyntaxError("not JSON")
        },
      })
    renderHook(() => useRefreshOnEvents({ active: true, since: "v1" }))

    await advance(EVENT_POLL.intervalMs * 3)
    expect(router.refresh).not.toHaveBeenCalled()

    version = "v2"
    await advance(EVENT_POLL.intervalMs)
    expect(router.refresh).toHaveBeenCalledTimes(1)
  })
})
