import { render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { LocalTime } from "../local-time"

const iso = "2026-11-28T15:00:00.000Z"

describe("LocalTime", () => {
  it("renders UTC on the server, where the viewer's zone is unknown", () => {
    expect(renderToString(<LocalTime iso={iso} />)).toContain(
      "Nov 28, 2026, 3:00 PM UTC",
    )
  })

  it("shows the viewer's local time in the browser, with a machine-readable date", () => {
    render(<LocalTime iso={iso} />)

    const time = screen.getByText(/2026/)
    expect(time.tagName).toBe("TIME")
    expect(time).toHaveAttribute("dateTime", iso)
    expect(time).not.toHaveTextContent("UTC")
  })
})
