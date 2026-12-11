import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { AiTierStatus } from "@/features/rebalance"

import { GuideDialog, GuidePanel } from "../guide-dialog"
import { GuideFab } from "../guide-launchers"
import { GuideProvider } from "../guide-provider"

const setAiAccessAction = vi.hoisted(() => vi.fn())
vi.mock("@/features/account/actions", () => ({ setAiAccessAction }))

const refresh = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }))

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

function ok(text: string | null) {
  return answer({
    status: "ok",
    data: {
      answer: text,
      show: [],
      proposal: null,
      ai: { tier: "paid", waitedSeconds: 0, elapsedSeconds: 1 },
    },
  })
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

function renderGuide({
  firstName = null,
  aiOn = false,
  aiTier = "unknown",
  available = false,
}: {
  firstName?: string | null
  aiOn?: boolean
  aiTier?: AiTierStatus
  available?: boolean
} = {}) {
  return render(
    <GuideProvider>
      <GuideFab />
      <GuideDialog>
        <GuidePanel
          firstName={firstName}
          aiOn={aiOn}
          aiTier={aiTier}
          available={available}
        />
      </GuideDialog>
    </GuideProvider>,
  )
}

async function openGuide(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Ask Rocca" }))
  return screen.findByRole("dialog", { name: "Ask Rocca" })
}

function requestBody(call = 0) {
  const [url, init] = fetchMock.mock.calls[call] as [string, RequestInit]
  return { url, body: JSON.parse(String(init.body)) as unknown }
}

describe("GuideDialog", () => {
  it("opens from the floating button and closes with Escape", async () => {
    const user = userEvent.setup()
    renderGuide({ available: true, aiOn: true })

    const fab = screen.getByRole("button", { name: "Ask Rocca" })
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await openGuide(user)
    expect(fab).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("textbox", { name: "Your question" })).toHaveFocus()

    await user.keyboard("{Escape}")

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    )
  })

  it("says what mode the agent is in and what it can and can't do", async () => {
    const user = userEvent.setup()
    renderGuide()

    const guide = await openGuide(user)
    expect(guide).toHaveTextContent("Read-only")
    const [read, trade, move, ...rest] = within(
      within(guide).getByRole("list", { name: "What Rocca can do" }),
    ).getAllByRole("listitem")
    expect(rest).toHaveLength(0)
    expect(read).toHaveTextContent(/^Read.*Accounts, positions and cash.*On$/)
    expect(trade).toHaveTextContent(/^Trade.*Place orders.*Off$/)
    expect(move).toHaveTextContent(/^Move.*Transfers and withdrawals.*Off$/)
    // AI is the user's switch, pinned in the header.
    expect(
      within(guide).getByRole("switch", { name: "AI answers (beta)" }),
    ).not.toBeChecked()
    expect(
      within(guide).getByRole("button", { name: "About AI answers" }),
    ).toBeInTheDocument()
  })

  it("opens with a personalized intro when a name is given", async () => {
    const user = userEvent.setup()
    renderGuide({ firstName: "Maya" })

    const guide = await openGuide(user)

    expect(
      within(guide).getByText(/Hi Maya — ask me about your accounts/i),
    ).toBeInTheDocument()
  })

  it("can't be asked anything while AI is off, and says how to turn it on", async () => {
    const user = userEvent.setup()
    renderGuide({ available: true })

    const guide = await openGuide(user)
    expect(guide).toHaveTextContent(
      "Turn on AI at the top to ask questions (beta).",
    )
    expect(guide).toHaveTextContent("Not investment advice")
    expect(
      within(guide).getByRole("textbox", { name: "Your question" }),
    ).toBeDisabled()
    expect(within(guide).getByRole("button", { name: "Send" })).toBeDisabled()
    expect(
      within(guide).getByRole("button", { name: "How risky is my portfolio?" }),
    ).toBeDisabled()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("turns AI on through the server and rolls back if it refuses", async () => {
    const user = userEvent.setup()
    setAiAccessAction.mockResolvedValueOnce({
      status: "error",
      reason: "failed",
    })
    renderGuide({ available: true })
    const guide = await openGuide(user)

    const toggle = within(guide).getByRole("switch", {
      name: "AI answers (beta)",
    })
    await user.click(toggle)

    expect(setAiAccessAction).toHaveBeenCalledWith(true)
    await waitFor(() => expect(toggle).not.toBeChecked())
    expect(refresh).not.toHaveBeenCalled()
  })

  it("refreshes the page's data once the server saves the switch", async () => {
    const user = userEvent.setup()
    setAiAccessAction.mockResolvedValueOnce({ status: "ok" })
    renderGuide({ available: true })
    const guide = await openGuide(user)

    await user.click(
      within(guide).getByRole("switch", { name: "AI answers (beta)" }),
    )

    await waitFor(() => expect(refresh).toHaveBeenCalledOnce())
    expect(
      within(guide).getByRole("textbox", { name: "Your question" }),
    ).toBeEnabled()
  })

  it("answers a starter in plain English by default, with the engine's charts", async () => {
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
    renderGuide({ available: true, aiOn: true, aiTier: "free" })
    const guide = await openGuide(user)

    expect(
      within(guide).getByRole("switch", { name: "AI answers (beta)" }),
    ).toBeChecked()
    expect(
      within(guide).getByText(/free AI tier · answers can take up to a minute/),
    ).toBeInTheDocument()
    expect(
      within(guide).getByRole("button", { name: "Explain simply" }),
    ).toHaveAttribute("aria-pressed", "true")
    await user.click(
      within(guide).getByRole("button", { name: "How risky is my portfolio?" }),
    )

    const log = within(guide).getByRole("log", { name: "Conversation" })
    expect(
      await within(log).findByText("30%", { selector: "strong" }),
    ).toBeInTheDocument()
    expect(within(log).getByText("NVDA drives most of it")).toBeInTheDocument()
    expect(within(log).getByText("Yearly swing")).toBeInTheDocument()
    // Once asked, the hello, the permissions and the starters make way.
    expect(within(guide).queryByText(/ask me about your accounts/i)).toBeNull()
    expect(
      within(guide).queryByRole("list", { name: "What Rocca can do" }),
    ).toBeNull()
    expect(
      within(guide).queryByRole("list", { name: "Questions to start with" }),
    ).toBeNull()
    expect(
      within(guide).getByRole("switch", { name: "AI answers (beta)" }),
    ).toBeInTheDocument()
    expect(
      within(log).getByRole("link", { name: /See your check-up/ }),
    ).toHaveAttribute("href", "/dashboard")
    expect(requestBody()).toEqual({
      url: "/dashboard/guide/ask",
      body: {
        messages: [{ role: "user", content: "How risky is my portfolio?" }],
        style: "simple",
      },
    })
  })

  it("asks in the standard style once Explain simply is switched off", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(ok("Mostly stocks."))
    renderGuide({ available: true, aiOn: true })
    const guide = await openGuide(user)

    await user.click(
      within(guide).getByRole("button", { name: "Explain simply" }),
    )
    await user.type(
      within(guide).getByRole("textbox", { name: "Your question" }),
      "What do I own?{Enter}",
    )

    expect(await within(guide).findByText("Mostly stocks.")).toBeInTheDocument()
    expect(requestBody().body).toMatchObject({ style: "standard" })
  })

  it("shows a safe fallback when the engine flags the AI's wording", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(ok(null))
    renderGuide({ available: true, aiOn: true })
    const guide = await openGuide(user)

    await user.type(
      within(guide).getByRole("textbox", { name: "Your question" }),
      "Will NVDA go up?{Enter}",
    )

    expect(
      await within(guide).findByText(/couldn't word that answer safely/),
    ).toBeInTheDocument()
  })

  it("explains a refused question without the engine's own message", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      answer({ status: "error", code: "quota", retryAfterSeconds: null }, 429),
    )
    renderGuide({ available: true, aiOn: true })
    const guide = await openGuide(user)

    await user.click(
      within(guide).getByRole("button", { name: "What's in my accounts?" }),
    )

    const alert = await within(guide).findByRole("alert")
    expect(alert).toHaveTextContent("You've reached today's limit")
    expect(
      within(alert).queryByRole("button", { name: "Try again" }),
    ).not.toBeInTheDocument()
  })

  it("opens full screen and keeps the conversation when closed and opened again", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(ok("You hold 12 funds."))
    renderGuide({ available: true, aiOn: true })
    let guide = await openGuide(user)
    expect(guide).toHaveClass("inset-0", "h-dvh", "w-full")

    await user.type(
      within(guide).getByRole("textbox", { name: "Your question" }),
      "What do I own?{Enter}",
    )
    expect(
      await within(guide).findByText("You hold 12 funds."),
    ).toBeInTheDocument()
    await user.click(within(guide).getByRole("button", { name: "Close" }))
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    )

    guide = await openGuide(user)
    expect(within(guide).getByText("You hold 12 funds.")).toBeInTheDocument()
  })

  it("lists this tab's conversations, says they aren't saved, and switches between them", async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(ok("You hold 12 funds."))
      .mockResolvedValueOnce(ok("About 30% a year."))
    renderGuide({ available: true, aiOn: true })
    const guide = await openGuide(user)
    const history = within(guide).getByRole("navigation", {
      name: "Conversations",
    })
    expect(history).toHaveTextContent("Your conversations show up here.")
    expect(history).toHaveTextContent(
      "Beta: conversations stay in this tab only and clear when you reload the page. We don't save anything about your accounts.",
    )
    expect(
      within(guide).getByRole("button", { name: "New chat" }),
    ).toBeDisabled()
    const field = within(guide).getByRole("textbox", { name: "Your question" })

    await user.type(field, "What do I own?{Enter}")
    expect(
      await within(guide).findByText("You hold 12 funds."),
    ).toBeInTheDocument()
    await user.click(within(guide).getByRole("button", { name: "New chat" }))
    expect(
      within(guide).queryByText("You hold 12 funds."),
    ).not.toBeInTheDocument()
    await user.type(field, "How risky is that?{Enter}")
    expect(
      await within(guide).findByText("About 30% a year."),
    ).toBeInTheDocument()

    const titles = within(history)
      .getAllByRole("listitem")
      .map((item) => item.textContent)
    expect(titles).toEqual(["How risky is that?", "What do I own?"])
    expect(
      within(history).getByRole("button", { name: "How risky is that?" }),
    ).toHaveAttribute("aria-current", "true")

    await user.click(
      within(history).getByRole("button", { name: "What do I own?" }),
    )
    expect(within(guide).getByText("You hold 12 funds.")).toBeInTheDocument()
    expect(
      within(guide).queryByText("About 30% a year."),
    ).not.toBeInTheDocument()

    await user.click(
      within(history).getByRole("button", { name: "Delete “What do I own?”" }),
    )
    expect(
      within(history).queryByRole("button", { name: "What do I own?" }),
    ).not.toBeInTheDocument()
    expect(
      within(guide).queryByText("You hold 12 funds."),
    ).not.toBeInTheDocument()
  })

  it("swaps the chat for the list on smaller screens, and back once one is picked", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(ok("You hold 12 funds."))
    renderGuide({ available: true, aiOn: true })
    const guide = await openGuide(user)
    await user.type(
      within(guide).getByRole("textbox", { name: "Your question" }),
      "What do I own?{Enter}",
    )
    await within(guide).findByText("You hold 12 funds.")
    const toggle = within(guide).getByRole("button", { name: "History" })
    expect(toggle).toHaveAttribute("aria-pressed", "false")

    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    await user.click(
      within(
        within(guide).getByRole("navigation", { name: "Conversations" }),
      ).getByRole("button", { name: "What do I own?" }),
    )

    expect(toggle).toHaveAttribute("aria-pressed", "false")
  })
})
