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
    expect(within(rail).queryByText("Morning brief")).not.toBeInTheDocument()

    await user.click(
      within(rail).getByRole("button", { name: /See where we're going/ }),
    )

    const items = within(rail).getAllByRole("listitem")
    expect(items).toHaveLength(5)
    expect(items[0]).toHaveTextContent("Morning brief")
    expect(items[0]).toHaveTextContent(/short message.*by text or in the app/i)
    expect(items[4]).toHaveTextContent("All your money")
  })
})
