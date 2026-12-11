import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { pathFor } from "../../path"
import { YourPath } from "../your-path"

describe("YourPath", () => {
  it("marks the step you're on, and the ones done", () => {
    render(
      <YourPath
        steps={pathFor({ connected: true, planSaved: false, checkup: "none" })}
      />,
    )

    const path = screen.getByRole("region", { name: "Your path" })
    const items = within(path).getAllByRole("listitem")
    expect(items).toHaveLength(4)
    expect(items[0]).toHaveTextContent("Connect (done)")
    expect(items[1]).toHaveAttribute("aria-current", "step")
    expect(items[1]).toHaveTextContent("Set your plan")
    expect(
      items.filter((item) => item.getAttribute("aria-current") === "step"),
    ).toHaveLength(1)
    expect(within(path).queryByRole("link")).not.toBeInTheDocument()
  })

  it.each(["moves", "on_plan"] as const)(
    "goes away once the check-up has run (%s)",
    (checkup) => {
      render(
        <YourPath
          steps={pathFor({ connected: true, planSaved: true, checkup })}
        />,
      )
      expect(
        screen.queryByRole("region", { name: "Your path" }),
      ).not.toBeInTheDocument()
    },
  )

  it("stays while the check-up hasn't run", () => {
    render(
      <YourPath
        steps={pathFor({ connected: true, planSaved: true, checkup: "none" })}
      />,
    )
    expect(
      screen.getByRole("region", { name: "Your path" }),
    ).toBeInTheDocument()
  })

  it("shows only the current step's one action", () => {
    render(
      <YourPath
        steps={pathFor({ connected: false, planSaved: false, checkup: "none" })}
        action={<a href="/dashboard/brokerages/connect">Connect a brokerage</a>}
      />,
    )

    const path = screen.getByRole("region", { name: "Your path" })
    expect(within(path).getAllByRole("link")).toHaveLength(1)
    expect(within(path).queryByRole("button")).not.toBeInTheDocument()
  })
})
