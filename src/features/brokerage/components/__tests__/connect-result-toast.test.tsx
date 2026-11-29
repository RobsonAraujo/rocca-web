import { render } from "@testing-library/react"
import { toast } from "sonner"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ConnectResultToast } from "../connect-result-toast"

vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}))

function visit(path: string) {
  window.history.replaceState({}, "", path)
}

afterEach(() => {
  visit("/")
  vi.clearAllMocks()
})

describe("ConnectResultToast", () => {
  it("announces a new connection once and cleans the URL", () => {
    visit("/dashboard?brokerage=connected&tab=1")
    render(<ConnectResultToast />)

    expect(toast.success).toHaveBeenCalledWith(
      "Brokerage connected. Your accounts can take a minute to appear.",
    )
    expect(window.location.search).toBe("?tab=1")
  })

  it("explains a failure and a cancellation", () => {
    visit("/dashboard?brokerage=failed")
    render(<ConnectResultToast />)
    expect(toast.error).toHaveBeenCalledTimes(1)

    visit("/dashboard?brokerage=cancelled")
    render(<ConnectResultToast />)
    expect(toast).toHaveBeenCalledWith("Connection cancelled.")
  })

  it("ignores anything else in the URL", () => {
    visit("/dashboard?brokerage=<script>")
    render(<ConnectResultToast />)

    expect(toast.success).not.toHaveBeenCalled()
    expect(toast.error).not.toHaveBeenCalled()
    expect(toast).not.toHaveBeenCalled()
  })
})
