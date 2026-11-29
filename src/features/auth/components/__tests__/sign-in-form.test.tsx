import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { googleSignInAction, signInAction } from "@/features/auth/actions"
import { SignInForm } from "../sign-in-form"

vi.mock("@/features/auth/actions", () => ({
  signInAction: vi.fn(),
  googleSignInAction: vi.fn(),
}))

const signIn = vi.mocked(signInAction)
const google = vi.mocked(googleSignInAction)

function visit(path: string) {
  window.history.replaceState({}, "", path)
}

describe("SignInForm", () => {
  afterEach(() => visit("/"))

  it("offers Google and an accessible email form", () => {
    render(<SignInForm />)

    expect(
      screen.getByRole("button", { name: "Continue with Google" }),
    ).toBeInTheDocument()
    const email = screen.getByLabelText("Email")
    expect(email).toHaveAttribute("type", "email")
    expect(email).toHaveAttribute("autocomplete", "email")
    expect(email).toBeRequired()
    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "autocomplete",
      "current-password",
    )
    expect(
      screen.getByRole("link", { name: "Forgot password?" }),
    ).toHaveAttribute("href", "/forgot-password")
  })

  it("explains an error carried in the URL", () => {
    visit("/sign-in?error=link_expired")
    render(<SignInForm />)

    expect(screen.getByRole("alert")).toHaveTextContent(
      "That link expired or was already used.",
    )
  })

  it("ignores an unknown error in the URL", () => {
    visit("/sign-in?error=%3Cscript%3E")
    render(<SignInForm />)

    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  })

  it("sends the credentials and where to return to", async () => {
    visit("/sign-in?next=%2Fdashboard%2Fsettings")
    signIn.mockResolvedValue({
      status: "error",
      message: "Email or password is incorrect.",
      values: { email: "maya@example.com" },
    })
    render(<SignInForm />)

    const user = userEvent.setup()
    await user.type(screen.getByLabelText("Email"), "maya@example.com")
    await user.type(screen.getByLabelText("Password"), "wrong")
    await user.click(screen.getByRole("button", { name: "Sign in" }))

    const sent = signIn.mock.calls[0]?.[1]
    expect(sent?.get("email")).toBe("maya@example.com")
    expect(sent?.get("password")).toBe("wrong")
    expect(sent?.get("next")).toBe("/dashboard/settings")

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email or password is incorrect.",
    )
    expect(screen.getByLabelText("Email")).toHaveValue("maya@example.com")
    expect(screen.getByLabelText("Password")).toHaveValue("")
  })

  it("passes where to return to through Google too", async () => {
    visit("/sign-in?next=%2Fdashboard%2Fsettings")
    google.mockResolvedValue({ status: "idle" })
    render(<SignInForm />)

    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Continue with Google" }))

    expect(google.mock.calls[0]?.[1].get("next")).toBe("/dashboard/settings")
  })
})
