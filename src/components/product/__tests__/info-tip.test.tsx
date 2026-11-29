import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { InfoTip } from "../info-tip"

describe("InfoTip", () => {
  it("explains a term on tap or click, and closes with Escape", async () => {
    render(
      <InfoTip label="What's an ETF?">
        A basket of many investments that you buy as one.
      </InfoTip>,
    )

    const trigger = screen.getByRole("button", { name: "What's an ETF?" })
    expect(screen.queryByText(/basket of many/)).not.toBeInTheDocument()

    await userEvent.click(trigger)
    expect(await screen.findByText(/basket of many/)).toBeVisible()

    await userEvent.keyboard("{Escape}")
    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })
})
