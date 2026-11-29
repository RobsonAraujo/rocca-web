import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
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

function renderView(props: Partial<Parameters<typeof PortfolioView>[0]> = {}) {
  render(
    <PortfolioView
      portfolio={portfolio}
      syncing={false}
      eventsVersion={null}
      {...props}
    />,
  )
}

describe("PortfolioView", () => {
  it("leads with the total of real USD accounts, and says what's left out", () => {
    renderView()

    expect(
      screen.getByRole("region", { name: "Your portfolio" }),
    ).toHaveTextContent("$11,234.56")
    expect(screen.getByText(/Across 2 accounts/)).toHaveTextContent(
      "1 account isn't included",
    )
    expect(
      screen.getByRole("button", {
        name: "Why aren't some accounts included?",
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Connect another brokerage" }),
    ).toHaveAttribute("href", "/dashboard/brokerages/connect")
  })

  it("shows where the money is by type, rounded, with a share of each", () => {
    renderView()

    const allocation = screen.getByRole("region", {
      name: "Where your money is",
    })
    const list = within(allocation).getByRole("list", {
      name: "Your money by type of investment",
    })
    const [stocks, cash] = within(list).getAllByRole("listitem")
    expect(stocks).toHaveTextContent(/Stocks.*\$638.*52%/)
    expect(cash).toHaveTextContent(/Cash, not invested.*\$596.*48%/)
    expect(
      within(allocation).getByRole("button", {
        name: "What does “Stocks” mean?",
      }),
    ).toBeInTheDocument()
  })

  it("counts brokerages, accounts and holdings under the total", () => {
    renderView()

    const glance = screen.getByLabelText("Portfolio at a glance")
    expect(glance).toHaveTextContent(/Brokerages\s*2/)
    expect(glance).toHaveTextContent(/Accounts\s*3/)
    expect(glance).toHaveTextContent(/Holdings\s*1/)
    expect(
      screen.getByRole("region", { name: "Your portfolio" }),
    ).toHaveTextContent(/Updated/)
  })

  it("lists every holding in the total in one table, and says what it leaves out", () => {
    renderView()

    const holdings = screen.getByRole("region", { name: "Holdings" })
    expect(holdings).toHaveTextContent("1 position across 2 accounts")
    const table = within(holdings).getByRole("table", {
      name: "Every holding across the accounts in your total",
    })
    const [, apple, cash] = within(table).getAllByRole("row")
    expect(apple).toHaveTextContent("AAPL")
    expect(apple).toHaveTextContent("Apple Inc. · Individual")
    expect(apple).toHaveTextContent("$638.09")
    expect(apple).toHaveTextContent("52%")
    expect(cash).toHaveTextContent("Cash, not invested")
    expect(cash).toHaveTextContent("$596.47")
    expect(holdings).toHaveTextContent(
      "One account isn't in your total (paper or another currency)",
    )
  })

  it("says why holdings are empty when every account is outside the total", () => {
    renderView({
      portfolio: {
        connections: [testConnection],
        accounts: [
          { ...testAccount, isPaper: true, holdings: testHoldings },
          { ...testAccount, id: "ira", isPaper: true, holdings: testHoldings },
        ],
      },
    })

    const holdings = screen.getByRole("region", { name: "Holdings" })
    expect(holdings).toHaveTextContent(
      "2 accounts aren't in your total (paper or another currency)",
    )
    expect(holdings).not.toHaveTextContent(/No positions yet|0 positions/)
    expect(within(holdings).queryByRole("table")).not.toBeInTheDocument()
    expect(screen.getByLabelText("Portfolio at a glance")).toHaveTextContent(
      /Holdings\s*2/,
    )
  })

  it("points to a broken connection from the top of the page", () => {
    renderView()

    expect(
      screen.getByText("Fidelity needs to be reconnected"),
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Review" })).toHaveAttribute(
      "href",
      "#accounts",
    )
  })

  it("lists accounts under their brokerage as rows, with exact values", () => {
    renderView()

    const robinhood = screen.getByRole("region", { name: "Robinhood" })
    const individual = within(robinhood).getByRole("article", {
      name: "Individual",
    })
    expect(individual).toHaveTextContent("****8443 · 1 holding")
    expect(individual).toHaveTextContent("$1,234.56")
  })

  it("opens an account's cash and positions in a sheet", async () => {
    renderView()

    const individual = screen.getByRole("article", { name: "Individual" })
    await userEvent.click(within(individual).getByRole("button"))

    const sheet = await screen.findByRole("dialog", { name: "Individual" })
    expect(sheet).toHaveTextContent("Robinhood · ****8443")
    const list = within(sheet).getByRole("list", {
      name: "Positions in Individual",
    })
    const [cash, apple] = within(list).getAllByRole("listitem")
    expect(cash).toHaveTextContent("Cash, not invested")
    expect(cash).toHaveTextContent("$596.47")
    expect(apple).toHaveTextContent("AAPL")
    expect(apple).toHaveTextContent("Stock · 3.5 shares at $182.31")
    expect(apple).toHaveTextContent("$638.09")
  })

  it("marks accounts outside the total and ones that failed to load", () => {
    renderView()

    const tfsa = screen.getByRole("article", { name: /TFSA/ })
    expect(within(tfsa).getByText("Not in total")).toBeInTheDocument()
    expect(tfsa).toHaveTextContent("CA$500.00")
    expect(tfsa).toHaveTextContent("Positions unavailable right now")
  })

  it("asks to reconnect only a broken connection, and keeps Disconnect in a menu", () => {
    renderView()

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
      within(robinhood).getByRole("button", { name: "Manage Robinhood" }),
    ).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /^Disconnect/ })).toBeNull()
  })

  it("puts what the page passes beside the portfolio", () => {
    renderView({ aside: <aside aria-label="Guide">Read-only</aside> })

    expect(
      within(screen.getByRole("region", { name: "Your portfolio" })).getByRole(
        "complementary",
        { name: "Guide" },
      ),
    ).toBeInTheDocument()
  })

  it("shows a loader while SnapTrade is still syncing", () => {
    renderView({
      portfolio: { connections: [testConnection], accounts: [] },
      syncing: true,
    })

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your accounts",
    )
    expect(
      screen.queryByText(/didn't find any investment accounts/),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Your portfolio" }),
    ).toHaveTextContent("$0.00")
  })

  it("says when a settled connection has no investment accounts", () => {
    renderView({ portfolio: { connections: [testConnection], accounts: [] } })

    expect(screen.queryByRole("status")).not.toBeInTheDocument()
    expect(
      screen.getByText("We didn't find any investment accounts at Robinhood."),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole("region", { name: "Where your money is" }),
    ).not.toBeInTheDocument()
  })

  it("says positions are on their way for an account not synced yet", () => {
    renderView({
      portfolio: {
        connections: [testConnection],
        accounts: [
          {
            ...testAccount,
            holdingsSynced: false,
            holdings: { ...testHoldings, positions: [], cash: [] },
          },
        ],
      },
      syncing: true,
      eventsVersion: "2026-11-29T10:00:00.000Z",
    })

    expect(
      screen.getByRole("article", { name: "Individual" }),
    ).toHaveTextContent("Loading positions from your brokerage…")
  })
})
