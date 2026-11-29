import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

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
  it("shows who is signed in, with the actions it's given", () => {
    render(
      <AccountMenu label="Maya Chen">
        <button type="submit">Sign out</button>
      </AccountMenu>,
    )
    expect(screen.getByText("Maya Chen")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument()
  })
})
