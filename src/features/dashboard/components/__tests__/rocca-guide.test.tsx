import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { RoccaGuide } from "../rocca-guide"

describe("RoccaGuide", () => {
  it("says what mode the agent is in and what it can't do", () => {
    render(<RoccaGuide />)

    const guide = screen.getByRole("region", { name: "Your Rocca guide" })
    expect(guide).toHaveTextContent("Read-only")
    expect(guide).toHaveTextContent("I can't trade or move money")
  })

  it("offers no advice and nothing simulated, only what's coming", () => {
    render(<RoccaGuide />)

    const guide = screen.getByRole("region", { name: "Your Rocca guide" })
    expect(guide).toHaveTextContent("Coming soon")
    expect(guide).not.toHaveTextContent(/simulated|suggest|should|buy|sell/i)
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
  })
})
