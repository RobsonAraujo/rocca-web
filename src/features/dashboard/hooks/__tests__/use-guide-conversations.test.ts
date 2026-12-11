import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  MAX_CONVERSATIONS,
  useGuideConversations,
} from "../use-guide-conversations"

const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

function ok(text: string) {
  return new Response(
    JSON.stringify({
      status: "ok",
      data: {
        answer: text,
        show: [],
        proposal: null,
        ai: { tier: "paid", waitedSeconds: 0, elapsedSeconds: 1 },
      },
    }),
  )
}

function sentBody(call = 0): unknown {
  const [, init] = fetchMock.mock.calls[call] as [string, RequestInit]
  return JSON.parse(String(init.body))
}

/** A request that answers only when `answer` is called, or fails on abort. */
function deferred() {
  let answer: (text: string) => void = () => {}
  fetchMock.mockImplementationOnce(
    (_url: string, init: RequestInit) =>
      new Promise<Response>((resolve, reject) => {
        answer = (text) => resolve(ok(text))
        init.signal?.addEventListener("abort", () =>
          reject(new DOMException("Aborted", "AbortError")),
        )
      }),
  )
  return { answer: (text: string) => answer(text) }
}

const titles = (list: { title: string }[]) => list.map((c) => c.title)

describe("useGuideConversations", () => {
  it("starts a conversation with the first question, in plain English", async () => {
    fetchMock.mockResolvedValueOnce(ok("Mostly stocks."))
    const { result } = renderHook(() => useGuideConversations())

    expect(result.current.simple).toBe(true)
    expect(result.current.activeId).toBeNull()
    await act(() => result.current.ask("What do I own?"))

    expect(sentBody()).toEqual({
      messages: [{ role: "user", content: "What do I own?" }],
      style: "simple",
    })
    expect(titles(result.current.list)).toEqual(["What do I own?"])
    expect(result.current.activeId).toBe(result.current.list[0]?.id)
    expect(result.current.turns.at(-1)).toMatchObject({
      status: "answered",
      content: "Mostly stocks.",
    })
  })

  it("asks in the standard style once simple is switched off", async () => {
    fetchMock.mockResolvedValueOnce(ok("Mostly stocks."))
    const { result } = renderHook(() => useGuideConversations())

    act(() => result.current.setSimple(false))
    await act(() => result.current.ask("What do I own?"))

    expect(sentBody()).toMatchObject({ style: "standard" })
  })

  it("follows up in the open conversation, with its history", async () => {
    fetchMock
      .mockResolvedValueOnce(ok("Mostly stocks."))
      .mockResolvedValueOnce(ok("About 30% a year."))
    const { result } = renderHook(() => useGuideConversations())

    await act(() => result.current.ask("What do I own?"))
    await act(() => result.current.ask("How risky is that?"))

    expect(result.current.list).toHaveLength(1)
    expect(sentBody(1)).toMatchObject({
      messages: [
        { role: "user", content: "What do I own?" },
        { role: "assistant", content: "Mostly stocks." },
        { role: "user", content: "How risky is that?" },
      ],
    })
  })

  it("asks again in place of a failed answer", async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: "error",
            code: "engine_unavailable",
            retryAfterSeconds: null,
          }),
          { status: 503 },
        ),
      )
      .mockResolvedValueOnce(ok("Mostly stocks."))
    const { result } = renderHook(() => useGuideConversations())

    await act(() => result.current.ask("What do I own?"))
    expect(result.current.turns.at(-1)).toMatchObject({ status: "error" })
    act(() => result.current.retry("What do I own?"))

    await waitFor(() =>
      expect(result.current.turns.at(-1)).toMatchObject({
        status: "answered",
      }),
    )
    expect(result.current.turns.map((turn) => turn.role)).toEqual([
      "user",
      "assistant",
    ])
    expect(sentBody(1)).toEqual(sentBody(0))
  })

  it("keeps a conversation on New chat, and its answer still lands there", async () => {
    const first = deferred()
    const { result } = renderHook(() => useGuideConversations())

    act(() => void result.current.ask("What do I own?"))
    const firstId = result.current.activeId
    act(() => result.current.newChat())
    expect(result.current.turns).toEqual([])
    expect(result.current.busy).toBe(false)
    await act(async () => first.answer("Mostly stocks."))

    expect(result.current.turns).toEqual([])
    act(() => result.current.select(firstId))
    expect(result.current.turns.at(-1)).toMatchObject({
      status: "answered",
      content: "Mostly stocks.",
    })
  })

  it("starts a fresh conversation on request, newest first", async () => {
    fetchMock
      .mockResolvedValueOnce(ok("Mostly stocks."))
      .mockResolvedValueOnce(ok("About 30% a year."))
    const { result } = renderHook(() => useGuideConversations())

    await act(() => result.current.ask("What do I own?"))
    await act(() =>
      result.current.ask("How risky is my portfolio?", { fresh: true }),
    )

    expect(titles(result.current.list)).toEqual([
      "How risky is my portfolio?",
      "What do I own?",
    ])
    expect(sentBody(1)).toMatchObject({
      messages: [{ role: "user", content: "How risky is my portfolio?" }],
    })
  })

  it("deletes a conversation, and stops waiting if it was answering", async () => {
    deferred()
    const { result } = renderHook(() => useGuideConversations())

    act(() => void result.current.ask("What do I own?"))
    const id = result.current.activeId
    act(() => result.current.setDraft("Next question"))
    act(() => result.current.remove(id!))

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.signal?.aborted).toBe(true)
    await waitFor(() => expect(result.current.list).toEqual([]))
    expect(result.current.activeId).toBeNull()
    expect(result.current.draft).toBe("Next question")
  })

  it(`keeps the newest ${MAX_CONVERSATIONS} conversations`, async () => {
    fetchMock.mockImplementation(async () => ok("Sure."))
    const { result } = renderHook(() => useGuideConversations())

    for (let n = 1; n <= MAX_CONVERSATIONS + 1; n += 1) {
      await act(() => result.current.ask(`Question ${n}`, { fresh: true }))
    }

    expect(result.current.list).toHaveLength(MAX_CONVERSATIONS)
    expect(result.current.list[0]?.title).toBe(
      `Question ${MAX_CONVERSATIONS + 1}`,
    )
    expect(titles(result.current.list)).not.toContain("Question 1")
  })
})
