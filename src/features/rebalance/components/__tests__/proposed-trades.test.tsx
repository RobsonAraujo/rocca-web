import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { recommendationFixture } from "@/features/rebalance/__tests__/test-utils"

import { reasonContent } from "../../content"
import { toProposal } from "../../proposal"
import { ProposedTrades } from "../proposed-trades"

function trades() {
  const outcome = toProposal(recommendationFixture(), {
    leftOut: [],
    accountsLeftOut: 0,
  })
  if (outcome.status !== "ok") throw new Error("expected a proposal")
  return outcome.proposal.trades
}

describe("ProposedTrades", () => {
  it("shows each move as a numbered step with action, ticker and amount first", () => {
    const list = trades()
    const first = list[0]
    if (!first) throw new Error("expected a trade")

    render(<ProposedTrades trades={list} numbered />)

    expect(screen.getByText("Step 1:")).toBeInTheDocument()
    expect(screen.getByText("Step 2:")).toBeInTheDocument()

    const row = screen.getByRole("button", {
      name: new RegExp(`Step 1:.*${first.ticker}`, "i"),
    })
    expect(
      within(row).getByText(first.action === "BUY" ? "Buy" : "Sell"),
    ).toBeInTheDocument()
    expect(within(row).getByText(first.ticker)).toBeInTheDocument()
  })

  it("keeps the first reasons visible before the row is opened", () => {
    const list = trades()
    const nvda = list.find((trade) => trade.ticker === "NVDA")
    if (!nvda || nvda.reasons.length === 0) {
      throw new Error("expected NVDA with reasons")
    }
    const [firstReason] = nvda.reasons
    if (!firstReason) throw new Error("expected a reason")

    render(<ProposedTrades trades={list} numbered />)

    expect(
      screen.getByText(reasonContent[firstReason].label),
    ).toBeInTheDocument()
    expect(screen.queryByText("Share of portfolio")).not.toBeInTheDocument()
  })

  it("opens a tidy panel with portfolio share and why as sentences", async () => {
    const user = userEvent.setup()
    const list = trades()
    const nvda = list.find((trade) => trade.ticker === "NVDA")
    if (!nvda || nvda.reasons.length === 0) {
      throw new Error("expected NVDA with reasons")
    }
    const [firstReason] = nvda.reasons
    if (!firstReason) throw new Error("expected a reason")

    render(<ProposedTrades trades={list} numbered />)

    const step = list.findIndex((trade) => trade.ticker === "NVDA") + 1
    await user.click(
      screen.getByRole("button", {
        name: new RegExp(`Step ${step}:.*NVDA`, "i"),
      }),
    )

    expect(screen.getByText("Share of portfolio")).toBeInTheDocument()
    expect(screen.getByText("Now")).toBeInTheDocument()
    expect(screen.getByText("After")).toBeInTheDocument()
    expect(screen.getByText("Why")).toBeInTheDocument()
    expect(
      screen.getByText((_, node) => {
        const text = node?.textContent ?? ""
        return (
          node?.tagName === "LI" &&
          text.includes(reasonContent[firstReason].label) &&
          text.includes(reasonContent[firstReason].explain)
        )
      }),
    ).toBeInTheDocument()
  })
})
