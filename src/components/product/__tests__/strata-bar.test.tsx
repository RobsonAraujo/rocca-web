import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { StrataBar } from "../strata-bar"

const segments = [
  { key: "stocks", share: 0.6, className: "bg-brand", label: "Stocks" },
  { key: "cash", share: 0.05, className: "hatch", label: "Cash" },
]

describe("StrataBar", () => {
  it("is one described image when it has a label", () => {
    render(<StrataBar segments={segments} label="Stocks 60%, cash 5%" />)

    expect(
      screen.getByRole("img", { name: "Stocks 60%, cash 5%" }),
    ).toBeInTheDocument()
  })

  it("only prints labels on segments wide enough to hold them", () => {
    const { container } = render(<StrataBar segments={segments} label="x" />)

    expect(container).toHaveTextContent("Stocks")
    expect(container).not.toHaveTextContent("Cash")
  })

  it("is hidden from assistive tech without a label", () => {
    render(<StrataBar segments={segments} />)

    expect(screen.queryByRole("img")).not.toBeInTheDocument()
  })
})
