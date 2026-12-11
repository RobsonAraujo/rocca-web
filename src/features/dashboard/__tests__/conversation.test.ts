import { describe, expect, it } from "vitest"

import { historyFor, type Turn } from "../conversation"

const ai = { tier: "free" as const, waitedSeconds: 0, elapsedSeconds: 1 }

describe("historyFor", () => {
  it("sends earlier questions and shown answers, then the new question", () => {
    const turns: Turn[] = [
      { id: "1", role: "user", content: "How risky am I?" },
      {
        id: "2",
        role: "assistant",
        status: "answered",
        content: "About 30% a year.",
        show: [],
        proposal: null,
        ai,
      },
      { id: "3", role: "user", content: "Why?" },
      {
        id: "4",
        role: "assistant",
        status: "answered",
        content: null,
        show: [],
        proposal: null,
        ai,
      },
      { id: "5", role: "user", content: "Try again" },
      {
        id: "6",
        role: "assistant",
        status: "error",
        error: { status: "error", code: "timeout", retryAfterSeconds: null },
        question: "Try again",
      },
    ]

    expect(historyFor(turns, "What should I watch?")).toEqual([
      { role: "user", content: "How risky am I?" },
      { role: "assistant", content: "About 30% a year." },
      { role: "user", content: "Why?" },
      { role: "user", content: "Try again" },
      { role: "user", content: "What should I watch?" },
    ])
  })

  it("keeps only the latest turns and starts on a question", () => {
    const turns: Turn[] = Array.from({ length: 12 }, (_, index): Turn =>
      index % 2 === 0
        ? { id: String(index), role: "user", content: `q${index}` }
        : {
            id: String(index),
            role: "assistant",
            status: "answered",
            content: `a${index}`,
            show: [],
            proposal: null,
            ai,
          },
    )

    const history = historyFor(turns, "last")

    expect(history.length).toBeLessThanOrEqual(10)
    expect(history[0]?.role).toBe("user")
    expect(history.at(-1)).toEqual({ role: "user", content: "last" })
  })
})
