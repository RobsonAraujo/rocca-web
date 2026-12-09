import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AccountMenu, getInitials } from "../account-menu"

describe("getInitials", () => {
  it.each([
    ["Maya Chen", "MC"],
    ["maya", "M"],
    ["maya.chen@example.com", "MC"],
    ["Ana Maria Souza", "AM"],
    ["   ", "?"],
  ])("turns %s into %s", (label, initials) => {
    expect(getInitials(label)).toBe(initials)
  })
})

describe("AccountMenu", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("names the signed-in person and opens to the actions it's given", async () => {
    const user = userEvent.setup()
    render(
      <AccountMenu label="Maya Chen">
        <button type="submit">Sign out</button>
      </AccountMenu>,
    )

    expect(
      screen.queryByRole("button", { name: "Sign out" }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Maya Chen" }))

    const sheet = await screen.findByRole("dialog", { name: "Maya Chen" })
    expect(sheet).toHaveTextContent("Signed in as")
    expect(
      within(sheet).getByRole("button", { name: "Sign out" }),
    ).toBeInTheDocument()
  })

  it("opens as a popover on wide screens", async () => {
    vi.stubGlobal(
      "matchMedia",
      (query: string) =>
        ({
          matches: true,
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    )
    const user = userEvent.setup()
    render(
      <AccountMenu label="Maya Chen">
        <button type="submit">Sign out</button>
      </AccountMenu>,
    )

    await user.click(screen.getByRole("button", { name: "Maya Chen" }))

    const popover = await screen.findByRole("dialog", { name: "Maya Chen" })
    expect(
      within(popover).getByRole("button", { name: "Sign out" }),
    ).toBeInTheDocument()
  })
})
