import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { GhostBar, SegmentedBar } from "../segmented-bar"

const segments = [
  { key: "stocks", share: 0.6, className: "bg-brand" },
  { key: "cash", share: 0.05, className: "bg-muted" },
]

describe("SegmentedBar", () => {
  it("is one described image when it has a label", () => {
    render(<SegmentedBar segments={segments} label="Stocks 60%, cash 5%" />)

    expect(
      screen.getByRole("img", { name: "Stocks 60%, cash 5%" }),
    ).toBeInTheDocument()
  })

  it("labels a segment only when it's wide enough to hold the label", () => {
    render(
      <SegmentedBar
        segments={[
          { key: "stocks", share: 0.6, className: "bg-brand", label: "60%" },
          { key: "cash", share: 0.05, className: "bg-muted", label: "5%" },
        ]}
      />,
    )

    expect(screen.getByText("60%")).toBeInTheDocument()
    expect(screen.queryByText("5%")).not.toBeInTheDocument()
  })

  it("is hidden from assistive tech without a label", () => {
    render(<SegmentedBar segments={segments} />)

    expect(screen.queryByRole("img")).not.toBeInTheDocument()
  })
})

describe("GhostBar", () => {
  it("is decoration only", () => {
    render(<GhostBar />)

    expect(screen.queryByRole("img")).not.toBeInTheDocument()
  })
})
