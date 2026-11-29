import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  disconnectBrokerageAction,
  startBrokerageConnectionAction,
} from "@/features/brokerage/actions"
import { testConnectionId } from "@/features/brokerage/__tests__/test-utils"

import { ConnectionActions } from "../connection-actions"

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock("@/features/brokerage/actions", () => ({
  startBrokerageConnectionAction: vi.fn(),
  disconnectBrokerageAction: vi.fn(),
}))

function renderActions(disabled = false) {
  render(
    <ConnectionActions
      connectionId={testConnectionId}
      brokerageName="Robinhood"
      disabled={disabled}
    />,
  )
}

afterEach(() => {
  vi.resetAllMocks()
})

describe("ConnectionActions", () => {
  it("asks for confirmation before disconnecting", async () => {
    vi.mocked(disconnectBrokerageAction).mockResolvedValue({
      status: "disconnected",
      since: null,
    })
    renderActions()

    await userEvent.click(
      screen.getByRole("button", { name: "Disconnect Robinhood" }),
    )
    expect(disconnectBrokerageAction).not.toHaveBeenCalled()
    const dialog = await screen.findByRole("alertdialog", {
      name: "Disconnect Robinhood?",
    })
    expect(dialog).toHaveTextContent("You can connect again at any time.")

    await userEvent.click(screen.getByRole("button", { name: "Disconnect" }))

    const [, sent] = vi.mocked(disconnectBrokerageAction).mock.calls[0] ?? []
    expect(sent?.get("connectionId")).toBe(testConnectionId)
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Disconnecting from SnapTrade…",
    )
  })

  it("does nothing when the user cancels", async () => {
    renderActions()

    await userEvent.click(
      screen.getByRole("button", { name: "Disconnect Robinhood" }),
    )
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }))

    expect(disconnectBrokerageAction).not.toHaveBeenCalled()
  })

  it("shows why a disconnect failed", async () => {
    vi.mocked(disconnectBrokerageAction).mockResolvedValue({
      status: "error",
      message: "We couldn't reach SnapTrade. Please try again in a minute.",
    })
    renderActions()

    await userEvent.click(
      screen.getByRole("button", { name: "Disconnect Robinhood" }),
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Disconnect" }),
    )

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't reach SnapTrade",
    )
  })

  it("reconnects a broken connection by its id", async () => {
    vi.mocked(startBrokerageConnectionAction).mockResolvedValue({
      status: "idle",
    })
    renderActions(true)

    await userEvent.click(
      screen.getByRole("button", { name: "Reconnect Robinhood" }),
    )

    const [, sent] =
      vi.mocked(startBrokerageConnectionAction).mock.calls[0] ?? []
    expect(sent?.get("reconnect")).toBe(testConnectionId)
  })
})
