import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { signUpAction } from "@/features/auth/actions"
import { SignUpForm } from "../sign-up-form"

vi.mock("@/features/auth/actions", () => ({
  signUpAction: vi.fn(),
  googleSignInAction: vi.fn(),
}))

const signUp = vi.mocked(signUpAction)

async function fillAndSubmit() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText("Full name"), "Maya Chen")
  await user.type(screen.getByLabelText("Email"), "maya@example.com")
  await user.type(screen.getByLabelText("Password"), "correct-horse")
  await user.click(screen.getByRole("button", { name: "Create account" }))
}

describe("SignUpForm", () => {
  it("describes the password rule next to the field", () => {
    render(<SignUpForm />)

    const password = screen.getByLabelText("Password")
    expect(password).toHaveAttribute("autocomplete", "new-password")
    expect(password).toHaveAttribute("minlength", "8")
    expect(password).toHaveAccessibleDescription("At least 8 characters.")
  })

  it("links the Terms and Privacy Policy it asks people to agree to", () => {
    render(<SignUpForm />)

    expect(screen.getByRole("link", { name: "Terms of Use" })).toHaveAttribute(
      "href",
      "/terms",
    )
    expect(
      screen.getByRole("link", { name: "Privacy Policy" }),
    ).toHaveAttribute("href", "/privacy")
  })

  it("asks to check the inbox once the account is created", async () => {
    signUp.mockResolvedValue({
      status: "success",
      message: "Check your inbox: we sent you a link.",
    })
    render(<SignUpForm />)

    await fillAndSubmit()

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Check your inbox",
    )
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument()
  })

  it("marks the field an error belongs to", async () => {
    signUp.mockResolvedValue({
      status: "error",
      message: "Choose a stronger password.",
      field: "password",
      values: { fullName: "Maya Chen", email: "maya@example.com" },
    })
    render(<SignUpForm />)

    await fillAndSubmit()

    const password = await screen.findByLabelText("Password")
    expect(password).toHaveAttribute("aria-invalid", "true")
    expect(password).toHaveAccessibleDescription(
      expect.stringContaining("Choose a stronger password."),
    )
    expect(screen.getByLabelText("Full name")).toHaveValue("Maya Chen")
  })
})
