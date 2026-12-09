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

  it("states cash, the largest holding and how fresh the figures are", () => {
    renderView()

    const glance = screen.getByLabelText("At a glance")
    expect(glance).toHaveTextContent(
      /Cash, not invested\$596.*48% of your money/,
    )
    expect(glance).toHaveTextContent(/Largest holdingAAPL\$638 · 52%/)
    expect(glance).toHaveTextContent(/Holdings1In 1 account/)
    expect(screen.getByText(/As of/)).toHaveTextContent(/As of Nov 28, 2026/)
  })

  it("adds up each brokerage's accounts in its header", () => {
    renderView({
      portfolio: {
        connections: [testConnection],
        accounts: [
          { ...testAccount, holdings: testHoldings },
          {
            ...testAccount,
            id: "roth",
            name: "Roth IRA",
            totalValue: { cents: 500_00, currency: "USD" },
            holdings: testHoldings,
          },
        ],
      },
    })

    expect(screen.getByRole("region", { name: "Robinhood" })).toHaveTextContent(
      /Robinhood\$1,734\.56/,
    )
  })

  it("adds up paper money, labeled, when every account is paper", () => {
    renderView({
      portfolio: {
        connections: [testConnection],
        accounts: [{ ...testAccount, isPaper: true, holdings: testHoldings }],
      },
    })

    const view = screen.getByRole("region", { name: "Your portfolio" })
    expect(view).toHaveTextContent(/Paper total.*\$1,234\.56/)
    expect(view).toHaveTextContent("Pretend money in 1 paper account")
    expect(
      screen.getByRole("button", { name: "Why paper money?" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Where your money is" }),
    ).toHaveTextContent("By type · Paper")
    expect(
      screen.getByRole("region", { name: "What you own most" }),
    ).toHaveTextContent("By holding · Paper")
    const individual = screen.getByRole("article", { name: "Individual" })
    expect(individual).toHaveTextContent("Paper")
    expect(individual).not.toHaveTextContent("Not in total")
  })

  it("shows where the money is by type, rounded, with a share of each", () => {
    renderView()

    const allocation = screen.getByRole("region", {
      name: "Where your money is",
    })
    const [stocks, cash] = within(allocation).getAllByRole("listitem")
    expect(stocks).toHaveTextContent(/Stocks.*\$638.*52%/)
    expect(cash).toHaveTextContent(/Cash, not invested.*\$596.*48%/)
    expect(
      within(allocation).getByRole("img", {
        name: /Stocks 52%, Cash, not invested 48%/,
      }),
    ).toBeInTheDocument()
    expect(
      within(allocation).getByRole("button", {
        name: "What does “Stocks” mean?",
      }),
    ).toBeInTheDocument()
    expect(allocation).toHaveTextContent(
      "Each square is 1% of your money, about $12.",
    )
  })

  it("lists what the user owns most, with its share of the money", () => {
    renderView()

    const top = screen.getByRole("region", { name: "What you own most" })
    const [apple] = within(top).getAllByRole("listitem")
    expect(apple).toHaveTextContent(/AAPL.*Apple Inc\./)
    expect(apple).toHaveTextContent("Stock · In 1 account")
    expect(apple).toHaveTextContent(/\$638.*52% of your money/)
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
