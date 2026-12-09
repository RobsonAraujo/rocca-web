import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { RoccaGuide } from "../rocca-guide"

describe("RoccaGuide", () => {
  it("says what mode the agent is in and what it can't do", () => {
    render(<RoccaGuide />)

    const guide = screen.getByRole("region", { name: "Ask Rocca" })
    expect(guide).toHaveTextContent("Read-only")
    const [read, trade, move] = within(
      within(guide).getByRole("list", { name: "What Rocca can do" }),
    ).getAllByRole("listitem")
    expect(read).toHaveTextContent(/^Read.*Accounts, positions and cash.*On$/)
    expect(trade).toHaveTextContent(/^Trade.*Place orders.*Off$/)
    expect(move).toHaveTextContent(/^Move.*Transfers and withdrawals.*Off$/)
  })

  it("opens with a personalized intro when a name is given", () => {
    render(<RoccaGuide name="Maya Chen" />)

    expect(
      screen.getByText(/Hi Maya — ask me about your accounts/i),
    ).toBeInTheDocument()
  })

  it("looks like a chat empty state without offering advice", () => {
    render(<RoccaGuide />)

    const guide = screen.getByRole("region", { name: "Ask Rocca" })
    expect(guide).toHaveTextContent("Coming soon")
    expect(
      screen.getByRole("heading", {
        name: "What do you want to know about your money?",
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText("Ask Rocca about your accounts…"),
    ).toBeDisabled()
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled()
    expect(
      screen.getByRole("button", { name: "What's in my accounts?" }),
    ).toBeDisabled()
    expect(
      screen.getByRole("button", { name: "Attach a statement" }),
    ).toBeDisabled()
    expect(guide).not.toHaveTextContent(/simulated|suggest|should|buy|sell/i)
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
  })
})
