import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { RoccaGuide } from "../rocca-guide"

const setAiAccessAction = vi.hoisted(() => vi.fn())
vi.mock("@/features/account/actions", () => ({ setAiAccessAction }))

const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
  setAiAccessAction.mockReset()
})

function answer(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status })
}

const proposal = {
  asOf: "2026-12-08",
  valueCents: 666245,
  mode: "model",
  riskProfile: "moderate",
  trades: [
    {
      ticker: "TSLA",
      action: "SELL",
      shares: "25",
      amountCents: 126475,
      price: "50.59",
      reasons: ["weak_recent_trend"],
      weights: { current: 0.19, target: null, after: 0 },
      news: [],
    },
  ],
  movedCents: 126475,
  holds: [],
  before: { yearlySwing: 0.3, spread: 2.9, cash: 0.23 },
  after: { yearlySwing: 0.22, spread: 2.2, cash: 0.06 },
  riskSources: [{ ticker: "NVDA", money: 0.39, risk: 0.61 }],
  mix: [{ label: "Cash", before: 0.23, after: 0.06 }],
  resolvedTargets: [],
  coverage: { notModelled: [], fetching: [], accountsLeftOut: 0 },
  notes: [],
}

describe("RoccaGuide", () => {
  it("says what mode the agent is in and what it can and can't do", () => {
    render(<RoccaGuide />)

    const guide = screen.getByRole("region", { name: "Ask Rocca" })
    expect(guide).toHaveTextContent("Read-only")
    const [read, trade, move, ai] = within(
      within(guide).getByRole("list", { name: "What Rocca can do" }),
    ).getAllByRole("listitem")
    expect(read).toHaveTextContent(/^Read.*Accounts, positions and cash.*On$/)
    expect(trade).toHaveTextContent(/^Trade.*Place orders.*Off$/)
    expect(move).toHaveTextContent(/^Move.*Transfers and withdrawals.*Off$/)
    expect(ai).toHaveTextContent(/^AI.*Reads your holdings to answer/)
    expect(
      within(ai!).getByRole("switch", { name: "AI answers (beta)" }),
    ).not.toBeChecked()
    expect(
      within(ai!).getByRole("button", { name: "About AI answers" }),
    ).toBeInTheDocument()
  })

  it("opens with a personalized intro when a name is given", () => {
    render(<RoccaGuide name="Maya Chen" />)

    expect(
      screen.getByText(/Hi Maya — ask me about your accounts/i),
    ).toBeInTheDocument()
  })

  it("can't be asked anything while AI is off, and says how to turn it on", () => {
    render(<RoccaGuide available />)

    const guide = screen.getByRole("region", { name: "Ask Rocca" })
    expect(guide).toHaveTextContent("Turn on AI above to ask questions (beta).")
    expect(guide).toHaveTextContent("Not investment advice")
    expect(
      screen.getByRole("textbox", { name: "Your question" }),
    ).toBeDisabled()
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled()
    expect(
      screen.getByRole("button", { name: "How risky is my portfolio?" }),
    ).toBeDisabled()
    expect(screen.queryByText("Beta · AI test")).not.toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("turns AI on through the server and rolls back if it refuses", async () => {
    const user = userEvent.setup()
    setAiAccessAction.mockResolvedValueOnce({
      status: "error",
      reason: "failed",
    })
    render(<RoccaGuide available />)

    const toggle = screen.getByRole("switch", { name: "AI answers (beta)" })
    await user.click(toggle)

    expect(setAiAccessAction).toHaveBeenCalledWith(true)
    await waitFor(() => expect(toggle).not.toBeChecked())
  })

  it("answers a starter with the AI's words and the engine's charts", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      answer({
        status: "ok",
        data: {
          answer:
            "Your yearly swing is about **30%**.\n\n- NVDA drives most of it",
          show: ["risk"],
          proposal,
          ai: { tier: "free", waitedSeconds: 0, elapsedSeconds: 2 },
        },
      }),
    )
    render(<RoccaGuide available aiOn aiTier="free" />)

    expect(screen.getByText("Beta · AI test")).toBeInTheDocument()
    expect(
      screen.getByText(/free AI tier · answers can take up to a minute/),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole("button", { name: "How risky is my portfolio?" }),
    )

    const log = screen.getByRole("log", { name: "Conversation" })
    expect(
      await within(log).findByText("30%", { selector: "strong" }),
    ).toBeInTheDocument()
    expect(within(log).getByText("NVDA drives most of it")).toBeInTheDocument()
    expect(within(log).getByText("Yearly swing")).toBeInTheDocument()
    expect(
      within(log).getByRole("link", { name: /See the full proposal/ }),
    ).toHaveAttribute("href", "/dashboard/rebalance")

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe("/dashboard/guide/ask")
    expect(JSON.parse(String(init.body))).toEqual({
      messages: [{ role: "user", content: "How risky is my portfolio?" }],
      style: "standard",
    })
  })

  it("shows a safe fallback when the engine flags the AI's wording", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      answer({
        status: "ok",
        data: {
          answer: null,
          show: [],
          proposal: null,
          ai: { tier: "paid", waitedSeconds: 0, elapsedSeconds: 1 },
        },
      }),
    )
    render(<RoccaGuide available aiOn />)

    await user.type(
      screen.getByRole("textbox", { name: "Your question" }),
      "Will NVDA go up?{Enter}",
    )

    expect(
      await screen.findByText(/couldn't word that answer safely/),
    ).toBeInTheDocument()
  })

  it("explains a refused question without the engine's own message", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      answer({ status: "error", code: "quota", retryAfterSeconds: null }, 429),
    )
    render(<RoccaGuide available aiOn />)

    await user.click(
      screen.getByRole("button", { name: "What's in my accounts?" }),
    )

    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("You've reached today's limit")
    expect(
      within(alert).queryByRole("button", { name: "Try again" }),
    ).not.toBeInTheDocument()
  })
})
