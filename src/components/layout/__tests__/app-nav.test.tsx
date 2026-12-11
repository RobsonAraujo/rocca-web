import { render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { activeHref, AppNav, AppTabBar, AppTabButton } from "../app-nav"

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/brokerages/connect",
}))

const items = [
  { href: "/dashboard", label: "Overview", icon: <svg /> },
  { href: "/dashboard/brokerages/connect", label: "Connect", icon: <svg /> },
]

describe("activeHref", () => {
  const hrefs = items.map((item) => item.href)

  it.each([
    ["/dashboard", "/dashboard"],
    ["/dashboard/brokerages/connect", "/dashboard/brokerages/connect"],
    ["/dashboard/brokerages/connect/extra", "/dashboard/brokerages/connect"],
    ["/dashboard/settings", "/dashboard"],
    ["/dashboards", undefined],
    ["/", undefined],
  ])("%s → %s", (pathname, expected) => {
    expect(activeHref(pathname, hrefs)).toBe(expected)
  })
})

describe.each([
  ["AppNav", AppNav],
  ["AppTabBar", AppTabBar],
])("%s", (_, Nav) => {
  it("marks only the current page", () => {
    render(<Nav items={items} label="Main" />)

    const nav = screen.getByRole("navigation", { name: "Main" })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Connect" })).toHaveAttribute(
      "aria-current",
      "page",
    )
    expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute(
      "aria-current",
    )
  })
})

describe("AppTabBar with an action", () => {
  it("puts the action in the middle, between the links", () => {
    render(
      <AppTabBar
        items={items}
        label="Main"
        action={<AppTabButton icon={<svg />} label="Ask" />}
      />,
    )

    const cells = within(
      screen.getByRole("navigation", { name: "Main" }),
    ).getAllByRole("listitem")
    expect(cells.map((cell) => cell.textContent)).toEqual([
      "Overview",
      "Ask",
      "Connect",
    ])
    expect(screen.getByRole("button", { name: "Ask" })).toHaveAttribute(
      "type",
      "button",
    )
  })
})
