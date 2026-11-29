import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { DropdownMenuItem } from "@/components/ui/dropdown-menu"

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
  it("shows who is signed in, and opens the actions it's given", async () => {
    render(
      <AccountMenu label="Maya Chen">
        <DropdownMenuItem>Sign out</DropdownMenuItem>
      </AccountMenu>,
    )

    const trigger = screen.getByRole("button", { name: "Maya Chen" })
    expect(screen.queryByRole("menuitem")).not.toBeInTheDocument()

    await userEvent.click(trigger)

    const menu = await screen.findByRole("menu")
    expect(menu).toHaveTextContent("Signed in as")
    expect(menu).toHaveTextContent("Maya Chen")
    expect(screen.getByRole("menuitem", { name: "Sign out" })).toBeVisible()
  })
})
