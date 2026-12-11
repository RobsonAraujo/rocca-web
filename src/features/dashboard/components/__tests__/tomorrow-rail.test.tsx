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

    expect(
      within(rail).getByText("Cash is 68%. Three moves ready when you are."),
    ).toBeInTheDocument()
    expect(
      within(rail).getByText(/Compared your accounts with your plan/),
    ).toBeInTheDocument()
    expect(
      within(rail).getByText(/places them at your broker/),
    ).toBeInTheDocument()
    expect(
      within(rail).getByRole("button", { name: "Confirm by text" }),
    ).toBeDisabled()
    expect(within(rail).getByText("Buy 36 VTI")).toBeInTheDocument()
    expect(within(rail).getByText("Est. tax $0")).toBeInTheDocument()
    expect(within(rail).getByText(/House down payment/)).toBeInTheDocument()
    expect(within(rail).getByText("$42,000 saved")).toBeInTheDocument()
    expect(within(rail).getByText("On track")).toBeInTheDocument()
    expect(within(rail).getByText("All your money")).toBeInTheDocument()
    expect(within(rail).getByText(/connect your bank/)).toBeInTheDocument()
  })
})
