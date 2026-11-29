import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Money } from "../money"

function renderMoney(cents: number) {
  render(
    <section aria-label="Total">
      <Money cents={cents} currency="USD" />
    </section>,
  )
  return screen.getByRole("region", { name: "Total" })
}

describe("Money", () => {
  it("reads as the exact amount, with the cents set apart", () => {
    expect(renderMoney(4821307)).toHaveTextContent(/^\$48,213\.07$/)
    expect(screen.getByText(".07")).toBeInTheDocument()
  })

  it("keeps the sign in front of a negative amount", () => {
    expect(renderMoney(-150)).toHaveTextContent(/^-\$1\.50$/)
  })
})
