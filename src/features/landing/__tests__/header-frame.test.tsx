import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { HeaderFrame } from "../header-frame"

function scrollTo(y: number) {
  act(() => {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true })
    fireEvent.scroll(window)
  })
}

describe("HeaderFrame", () => {
  afterEach(() => scrollTo(0))

  it("sits on the hero at the top and gets its bar once the page scrolls", () => {
    render(<HeaderFrame>Rocca</HeaderFrame>)
    const header = screen.getByRole("banner")
    expect(header).not.toHaveAttribute("data-solid")

    scrollTo(200)
    expect(header).toHaveAttribute("data-solid")

    scrollTo(0)
    expect(header).not.toHaveAttribute("data-solid")
  })
})
