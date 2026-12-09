import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { GhostWaffle, squaresFor, WaffleChart } from "../waffle-chart"

const sum = (counts: number[]) => counts.reduce((all, n) => all + n, 0)

describe("squaresFor", () => {
  it("splits 100 squares by share, always adding up to 100", () => {
    expect(squaresFor([0.46, 0.35, 0.07, 0.07, 0.05])).toEqual([
      46, 35, 7, 7, 5,
    ])
    const thirds = squaresFor([1, 1, 1])
    expect(thirds).toEqual([34, 33, 33])
    expect(sum(squaresFor([0.123, 0.456, 0.421]))).toBe(100)
  })

  it("gives a sliver one square, taken from the largest part", () => {
    expect(squaresFor([0.998, 0.002])).toEqual([99, 1])
  })

  it("scales shares that don't add up to one", () => {
    expect(squaresFor([2, 2])).toEqual([50, 50])
  })

  it("draws nothing for nothing, and ignores negative parts", () => {
    expect(squaresFor([0, 0])).toEqual([0, 0])
    expect(squaresFor([-1, 1])).toEqual([0, 100])
  })
})

describe("WaffleChart", () => {
  it("is one labeled image of 100 squares", () => {
    const { container } = render(
      <WaffleChart
        label="Stocks 60%, cash 40%"
        parts={[
          { key: "stocks", share: 0.6, className: "bg-brand-800" },
          { key: "cash", share: 0.4, className: "hatch" },
        ]}
      />,
    )

    const chart = screen.getByRole("img", { name: "Stocks 60%, cash 40%" })
    expect(chart.children).toHaveLength(100)
    expect(container.querySelectorAll(".bg-brand-800")).toHaveLength(60)
  })
})

describe("GhostWaffle", () => {
  it("is decoration only", () => {
    render(<GhostWaffle />)

    expect(screen.queryByRole("img")).not.toBeInTheDocument()
  })
})
