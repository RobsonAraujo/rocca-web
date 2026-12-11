import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { TomorrowRail } from "../tomorrow-rail"

describe("TomorrowRail", () => {
  it("stays closed until you open see where we're going", async () => {
    const user = userEvent.setup()
    render(<TomorrowRail />)

    const rail = screen.getByRole("region", { name: "See where we're going" })
    expect(
      within(rail).getByRole("button", { name: /See where we're going/ }),
    ).toHaveAttribute("aria-expanded", "false")
    expect(
      within(rail).queryByText("Cash is 68%. Three moves ready when you are."),
    ).not.toBeInTheDocument()

    await user.click(
      within(rail).getByRole("button", { name: /See where we're going/ }),
    )

    // Mini demos: phone brief, confirm sheet, tax pick, goal ring, bank link.
    expect(
      within(rail).getByText("Cash is 68%. Three moves ready when you are."),
    ).toBeInTheDocument()
    expect(within(rail).getByText("7:42 AM")).toBeInTheDocument()
    expect(within(rail).getByText("Place 3 moves?")).toBeInTheDocument()
    expect(within(rail).getByText("206 BND")).toBeInTheDocument()
    expect(within(rail).getByText("Rocca picks")).toBeInTheDocument()
    expect(within(rail).getByText("53%")).toBeInTheDocument()
    expect(within(rail).getByText("$54,746")).toBeInTheDocument()
    expect(within(rail).getByText("$12,400")).toBeInTheDocument()
    expect(within(rail).getByText(/connect your bank/)).toBeInTheDocument()
  })
})
