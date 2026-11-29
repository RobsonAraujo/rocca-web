import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import type { HoldingRow } from "@/features/brokerage/holdings"

import { HOLDINGS_PAGE_SIZE, HoldingsTable } from "../holdings-table"

function row(index: number, overrides: Partial<HoldingRow> = {}): HoldingRow {
  return {
    id: `row-${index}`,
    category: "stocks",
    kind: "stock",
    symbol: `S${String(index).padStart(2, "0")}`,
    description: `Company ${index}`,
    quantity: "1",
    price: "10",
    // Larger index, larger value: S11 leads when sorted by value.
    valueCents: (index + 1) * 100_00,
    currency: "USD",
    share: 0.05,
    accounts: ["Individual"],
    ...overrides,
  }
}

const rows: HoldingRow[] = [
  ...Array.from({ length: 10 }, (_, index) => row(index)),
  row(10, {
    symbol: "VTI",
    description: "Vanguard Total Stock Market",
    category: "funds",
    kind: "etf",
  }),
  row(11, {
    id: "cash",
    symbol: "",
    description: null,
    category: "cash",
    kind: null,
    quantity: null,
    price: null,
  }),
]

const bodyRows = () =>
  within(screen.getByRole("table")).getAllByRole("row").slice(1)

describe("HoldingsTable", () => {
  it("shows ten rows, largest first, and the rest on request", async () => {
    render(<HoldingsTable rows={rows} />)

    expect(bodyRows()).toHaveLength(HOLDINGS_PAGE_SIZE)
    expect(bodyRows()[0]).toHaveTextContent("Cash, not invested")
    expect(screen.getByRole("columnheader", { name: /Value/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    )

    await userEvent.click(screen.getByRole("button", { name: "Show all 12" }))
    expect(bodyRows()).toHaveLength(12)
    expect(screen.getByRole("button", { name: "Show fewer" })).toHaveAttribute(
      "aria-expanded",
      "true",
    )
  })

  it("filters by the types the user holds, one chip always on", async () => {
    render(<HoldingsTable rows={rows} />)

    const filters = screen.getByRole("group", {
      name: "Filter holdings by type",
    })
    expect(
      within(filters)
        .getAllByRole("button")
        .map((chip) => chip.textContent),
    ).toEqual(["All", "Stocks", "ETFs & funds", "Cash"])

    const funds = within(filters).getByRole("button", { name: "ETFs & funds" })
    await userEvent.click(funds)
    expect(bodyRows()).toHaveLength(1)
    expect(bodyRows()[0]).toHaveTextContent("VTI")

    // Pressing the selected chip again doesn't leave the filter empty.
    await userEvent.click(funds)
    expect(funds).toHaveAttribute("aria-pressed", "true")
  })

  it("searches by symbol or name, and offers a way back from no results", async () => {
    render(<HoldingsTable rows={rows} />)
    const search = screen.getByRole("searchbox", { name: "Search holdings" })

    await userEvent.type(search, "vanguard")
    expect(bodyRows()).toHaveLength(1)

    await userEvent.clear(search)
    await userEvent.type(search, "nothing like this")
    expect(screen.getByText("No holdings match that search.")).toBeVisible()

    await userEvent.click(
      screen.getByRole("button", { name: "Clear search and filter" }),
    )
    expect(search).toHaveValue("")
    expect(bodyRows()).toHaveLength(HOLDINGS_PAGE_SIZE)
  })

  it("sorts by asset name, and flips on a second click", async () => {
    render(<HoldingsTable rows={rows} />)
    const asset = screen.getByRole("button", { name: "Asset" })

    await userEvent.click(asset)
    expect(screen.getByRole("columnheader", { name: /Asset/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    )
    expect(bodyRows()[0]).toHaveTextContent("Cash, not invested")
    expect(bodyRows()[1]).toHaveTextContent("S00")

    await userEvent.click(asset)
    expect(bodyRows()[0]).toHaveTextContent("VTI")
  })

  it("keeps a short list free of controls", () => {
    render(<HoldingsTable rows={rows.slice(0, 2)} />)

    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument()
    expect(screen.queryByRole("group")).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Show all/ })).toBeNull()
  })
})
