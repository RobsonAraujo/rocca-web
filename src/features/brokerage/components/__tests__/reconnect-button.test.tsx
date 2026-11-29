import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { startBrokerageConnectionAction } from "@/features/brokerage/actions"
import { testConnectionId } from "@/features/brokerage/__tests__/test-utils"

import { ReconnectButton } from "../reconnect-button"

vi.mock("@/features/brokerage/actions", () => ({
  startBrokerageConnectionAction: vi.fn(),
}))

afterEach(() => {
  vi.resetAllMocks()
})

function renderButton() {
  render(
    <ReconnectButton
      connectionId={testConnectionId}
      brokerageName="Robinhood"
    />,
  )
}

describe("ReconnectButton", () => {
  it("reconnects a broken connection by its id", async () => {
    vi.mocked(startBrokerageConnectionAction).mockResolvedValue({
      status: "idle",
    })
    renderButton()

    await userEvent.click(
      screen.getByRole("button", { name: "Reconnect Robinhood" }),
    )

    const [, sent] =
      vi.mocked(startBrokerageConnectionAction).mock.calls[0] ?? []
    expect(sent?.get("reconnect")).toBe(testConnectionId)
  })

  it("shows why reconnecting failed", async () => {
    vi.mocked(startBrokerageConnectionAction).mockResolvedValue({
      status: "error",
      message: "We couldn't reach SnapTrade. Please try again in a minute.",
    })
    renderButton()

    await userEvent.click(
      screen.getByRole("button", { name: "Reconnect Robinhood" }),
    )

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't reach SnapTrade",
    )
  })
})
