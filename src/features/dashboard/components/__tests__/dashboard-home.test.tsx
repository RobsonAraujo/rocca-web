import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { DashboardHome } from "../dashboard-home"

describe("DashboardHome", () => {
  it("greets the user by first name", () => {
    render(<DashboardHome name="Maya Chen" />)
    expect(
      screen.getByRole("heading", { level: 1, name: "Welcome, Maya" }),
    ).toBeInTheDocument()
  })

  it("greets without a name when the profile has none", () => {
    render(<DashboardHome name={null} />)
    expect(
      screen.getByRole("heading", { level: 1, name: "Welcome" }),
    ).toBeInTheDocument()
  })

  it("shows the sections it's given, and nothing simulated", () => {
    render(
      <DashboardHome name="Maya">
        <section aria-label="Portfolio">Real data</section>
      </DashboardHome>,
    )
    expect(
      screen.getByRole("region", { name: "Portfolio" }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/simulated/i)).not.toBeInTheDocument()
  })
})
