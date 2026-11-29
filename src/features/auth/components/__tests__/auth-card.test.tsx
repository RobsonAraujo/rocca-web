import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AuthCard } from "../auth-card"

describe("AuthCard", () => {
  it("renders the page heading, its content and the footer link", () => {
    render(
      <AuthCard
        title="Sign in to Rocca"
        description="Welcome back."
        footer={{
          text: "New here?",
          linkLabel: "Create an account",
          href: "/sign-up",
        }}
      >
        <p>Form goes here</p>
      </AuthCard>,
    )
    expect(
      screen.getByRole("heading", { level: 1, name: "Sign in to Rocca" }),
    ).toBeInTheDocument()
    expect(screen.getByText("Form goes here")).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/sign-up")
  })
})
