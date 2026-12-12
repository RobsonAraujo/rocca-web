import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { MixShift } from "../mix-shift"

describe("MixShift", () => {
  it("lists each holding with Now and After columns, not an arrow string", () => {
    render(
      <MixShift
        mix={[
          { label: "BND", before: 0, after: 0.28 },
          { label: "NVDA", before: 0.03, after: 0.01 },
          { label: "Cash", before: 0.69, after: 0.12 },
        ]}
      />,
    )

    const table = screen.getByRole("table")
    expect(
      within(table).getByRole("columnheader", { name: "Now" }),
    ).toBeInTheDocument()
    expect(
      within(table).getByRole("columnheader", { name: "After" }),
    ).toBeInTheDocument()

    const bnd = within(table).getByRole("row", { name: /BND/ })
    expect(bnd).toHaveTextContent(/now 0%, after 28%/i)
    expect(bnd).not.toHaveTextContent("→")

    expect(screen.getByRole("img", { name: /^Now:/ })).toBeInTheDocument()
    expect(
      screen.getByRole("img", { name: /^After trades:/ }),
    ).toBeInTheDocument()
  })
})
