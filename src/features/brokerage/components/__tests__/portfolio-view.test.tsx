import { render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import {
  testAccount,
  testConnection,
  testHoldings,
} from "@/features/brokerage/__tests__/test-utils"
import type { Portfolio } from "@/features/brokerage/types"

import { PortfolioView } from "../portfolio-view"

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock("@/features/brokerage/actions", () => ({
  startBrokerageConnectionAction: vi.fn(),
  disconnectBrokerageAction: vi.fn(),
}))

const brokenConnection = {
  ...testConnection,
  id: "broken",
  brokerageName: "Fidelity",
  disabled: true,
}

const portfolio: Portfolio = {
  connections: [testConnection, brokenConnection],
  accounts: [
    { ...testAccount, holdings: testHoldings },
    {
      ...testAccount,
      id: "tfsa",
      name: "TFSA",
      totalValue: { cents: 500_00, currency: "CAD" },
      holdings: null,
    },
    {
      ...testAccount,
      id: "fid",
      connectionId: "broken",
      name: null,
      totalValue: { cents: 10_000_00, currency: "USD" },
      holdings: { ...testHoldings, positions: [], cash: [] },
    },
  ],
}

describe("PortfolioView", () => {
  it("shows the total of real USD accounts, and says what's left out", () => {
    render(
      <PortfolioView
        portfolio={portfolio}
        syncing={false}
        eventsVersion={null}
      />,
    )

    expect(screen.getByText("$11,234.56")).toBeInTheDocument()
    expect(screen.getByText(/Across 2 accounts/)).toHaveTextContent(
      "1 account isn't included",
    )
    expect(
      screen.getByRole("link", { name: "Connect another brokerage" }),
    ).toHaveAttribute("href", "/dashboard/brokerages/connect")
  })

  it("groups accounts under their brokerage, with exact values", () => {
    render(
      <PortfolioView
        portfolio={portfolio}
        syncing={false}
        eventsVersion={null}
      />,
    )

    const robinhood = screen.getByRole("region", { name: "Robinhood" })
    const individual = within(robinhood).getByRole("article", {
      name: "Individual",
    })
    expect(within(individual).getByText("****8443")).toBeInTheDocument()
    expect(within(individual).getByText("$1,234.56")).toBeInTheDocument()
    expect(within(individual).getByText("$596.47")).toBeInTheDocument()

    const table = within(individual).getByRole("table", {
      name: "Positions in Individual",
    })
    const [, row] = within(table).getAllByRole("row")
    expect(row).toHaveTextContent("AAPL")
    expect(row).toHaveTextContent("3.5")
    expect(row).toHaveTextContent("$182.31")
    expect(row).toHaveTextContent("$638.09")
  })

  it("marks accounts outside the total and ones that failed to load", () => {
    render(
      <PortfolioView
        portfolio={portfolio}
        syncing={false}
        eventsVersion={null}
      />,
    )

    const tfsa = screen.getByRole("article", { name: /TFSA/ })
    expect(within(tfsa).getByText("Not in total")).toBeInTheDocument()
    expect(within(tfsa).getByText("CA$500.00")).toBeInTheDocument()
    expect(
      within(tfsa).getByText(/couldn't load this account's positions/),
    ).toBeInTheDocument()
  })

  it("asks to reconnect only a broken connection", () => {
    render(
      <PortfolioView
        portfolio={portfolio}
        syncing={false}
        eventsVersion={null}
      />,
    )

    const fidelity = screen.getByRole("region", { name: /Fidelity/ })
    expect(within(fidelity).getByText("Needs reconnect")).toBeInTheDocument()
    expect(
      within(fidelity).getByRole("button", { name: "Reconnect Fidelity" }),
    ).toBeInTheDocument()
    expect(
      within(fidelity).getByRole("article", { name: "Fidelity account" }),
    ).toHaveTextContent("No positions in this account.")

    const robinhood = screen.getByRole("region", { name: "Robinhood" })
    expect(
      within(robinhood).queryByRole("button", { name: /Reconnect/ }),
    ).not.toBeInTheDocument()
    expect(
      within(robinhood).getByRole("button", { name: "Disconnect Robinhood" }),
    ).toBeInTheDocument()
  })

  it("shows a loader while SnapTrade is still syncing", () => {
    render(
      <PortfolioView
        portfolio={{ connections: [testConnection], accounts: [] }}
        syncing
        eventsVersion={null}
      />,
    )

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your accounts",
    )
    expect(
      screen.queryByText(/didn't find any investment accounts/),
    ).not.toBeInTheDocument()
    expect(screen.getByText("$0.00")).toBeInTheDocument()
  })

  it("says when a settled connection has no investment accounts", () => {
    render(
      <PortfolioView
        portfolio={{ connections: [testConnection], accounts: [] }}
        syncing={false}
        eventsVersion={null}
      />,
    )

    expect(screen.queryByRole("status")).not.toBeInTheDocument()
    expect(
      screen.getByText("We didn't find any investment accounts at Robinhood."),
    ).toBeInTheDocument()
  })

  it("says positions are on their way for an account not synced yet", () => {
    render(
      <PortfolioView
        portfolio={{
          connections: [testConnection],
          accounts: [
            {
              ...testAccount,
              holdingsSynced: false,
              holdings: { ...testHoldings, positions: [], cash: [] },
            },
          ],
        }}
        syncing
        eventsVersion="2026-11-29T10:00:00.000Z"
      />,
    )

    expect(
      screen.getByText("Loading positions from your brokerage…"),
    ).toBeInTheDocument()
  })
})
