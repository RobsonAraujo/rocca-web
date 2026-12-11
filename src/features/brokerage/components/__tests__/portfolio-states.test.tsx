import { render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import {
  PortfolioEmpty,
  PortfolioLoadError,
  PortfolioUnavailable,
} from "../portfolio-states"

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))

describe("PortfolioEmpty", () => {
  it("welcomes a new user with first steps and one clear next step", () => {
    render(<PortfolioEmpty />)

    expect(
      screen.getByRole("heading", {
        name: "See all your investments in one place",
      }),
    ).toBeInTheDocument()
    const [account, connect, ask] = within(
      screen.getByRole("list"),
    ).getAllByRole("listitem")
    expect(account).toHaveTextContent("Create your account (Done)")
    expect(connect).toHaveTextContent("Connect a brokerage")
    expect(ask).toHaveTextContent("Ask Rocca about your portfolio")
    expect(ask).not.toHaveTextContent("Coming soon")
    expect(
      screen.getByRole("link", { name: "Connect a brokerage" }),
    ).toHaveAttribute("href", "/dashboard/brokerages/connect")
    expect(screen.getByText(/never sees your brokerage password/)).toBeVisible()
  })

  it("leaves the steps to the page when it already shows the way", () => {
    render(<PortfolioEmpty steps={false} />)

    expect(
      screen.getByRole("heading", {
        name: "See all your investments in one place",
      }),
    ).toBeInTheDocument()
    expect(screen.queryByRole("list")).not.toBeInTheDocument()
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
  })

  it("waits for SnapTrade instead, right after connecting", () => {
    render(<PortfolioEmpty waitingFor={{ since: null }} />)

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your accounts",
    )
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
  })
})

describe("portfolio notices", () => {
  it("announces a load failure, calmly", () => {
    render(<PortfolioLoadError />)

    expect(screen.getByRole("alert")).toHaveTextContent(
      "We couldn't load your portfolio",
    )
  })

  it("doesn't interrupt when connections are simply off", () => {
    render(<PortfolioUnavailable />)

    expect(
      screen.getByText("Brokerage connections aren't available right now"),
    ).toBeInTheDocument()
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  })
})
