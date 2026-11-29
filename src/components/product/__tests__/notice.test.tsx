import { render, screen } from "@testing-library/react"
import { CircleAlertIcon } from "lucide-react"
import { describe, expect, it } from "vitest"

import { Notice } from "../notice"

describe("Notice", () => {
  it("stays quiet unless it's given a live role", () => {
    render(
      <Notice tone="learn" icon={CircleAlertIcon} title="Delayed">
        Data may be out of date.
      </Notice>,
    )

    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
    expect(screen.getByText("Delayed")).toBeInTheDocument()
    expect(screen.getByText("Data may be out of date.")).toBeInTheDocument()
  })

  it("announces itself and shows its action when asked to", () => {
    render(
      <Notice
        role="status"
        tone="brand"
        icon={CircleAlertIcon}
        busy
        title="Loading your accounts"
        action={<button type="button">Refresh</button>}
      />,
    )

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your accounts",
    )
    expect(screen.getByRole("button", { name: "Refresh" })).toBeInTheDocument()
  })
})
