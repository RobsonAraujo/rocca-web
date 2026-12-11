import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { parseBlocks, RichText } from "../rich-text"

describe("parseBlocks", () => {
  it("splits paragraphs, bullets and numbered lists", () => {
    expect(
      parseBlocks(
        "First line\nsame paragraph\n\n- one\n* two\n\n1. a\n2) b\n### Heading",
      ),
    ).toEqual([
      { kind: "paragraph", text: "First line same paragraph" },
      { kind: "list", ordered: false, items: ["one", "two"] },
      { kind: "list", ordered: true, items: ["a", "b"] },
      { kind: "paragraph", text: "**Heading**" },
    ])
  })
})

describe("RichText", () => {
  it("renders bold and lists as elements", () => {
    render(<RichText text={"Your swing is **30%**.\n\n- NVDA drives it"} />)

    expect(screen.getByText("30%").tagName).toBe("STRONG")
    expect(screen.getByRole("listitem")).toHaveTextContent("NVDA drives it")
  })

  it("never turns model text into markup or links", () => {
    const { container } = render(
      <RichText
        text={
          '<img src=x onerror="alert(1)"> [click](javascript:alert(1)) <a href="https://evil">x</a>'
        }
      />,
    )

    expect(container.querySelector("img")).toBeNull()
    expect(container.querySelector("a")).toBeNull()
    expect(container).toHaveTextContent('<img src=x onerror="alert(1)">')
  })
})
