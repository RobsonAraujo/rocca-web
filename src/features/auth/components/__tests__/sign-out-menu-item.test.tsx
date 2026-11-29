import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  DropdownMenu,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu"
import { signOutAction } from "@/features/auth/actions"

import { SignOutMenuItem } from "../sign-out-menu-item"

vi.mock("@/features/auth/actions", () => ({ signOutAction: vi.fn() }))

describe("SignOutMenuItem", () => {
  it("signs out from the menu and says so while it runs", async () => {
    // The server redirects when it's done, so the action never resolves here.
    vi.mocked(signOutAction).mockReturnValue(new Promise(() => {}))
    render(
      <DropdownMenu open>
        <DropdownMenuContent>
          <SignOutMenuItem />
        </DropdownMenuContent>
      </DropdownMenu>,
    )

    await userEvent.click(screen.getByRole("menuitem", { name: "Sign out" }))

    expect(signOutAction).toHaveBeenCalledOnce()
    expect(
      await screen.findByRole("menuitem", { name: "Signing out…" }),
    ).toHaveAttribute("aria-disabled", "true")
  })
})
