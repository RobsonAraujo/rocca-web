import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { ErrorState } from "../error-state"

describe("ErrorState", () => {
  it("names the problem as the page heading and offers a retry", async () => {
    const onRetry = vi.fn()
    render(
      <ErrorState
        title="We couldn't load this page"
        description="Please try again."
        retryLabel="Try again"
        onRetry={onRetry}
      />,
    )

    expect(screen.getByRole("alert")).toHaveTextContent("Please try again.")
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "We couldn't load this page",
      }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
