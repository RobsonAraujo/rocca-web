import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { disconnectBrokerageAction } from "@/features/brokerage/actions"
import { testConnectionId } from "@/features/brokerage/__tests__/test-utils"

import { ConnectionMenu } from "../connection-menu"

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock("@/features/brokerage/actions", () => ({
  disconnectBrokerageAction: vi.fn(),
}))

afterEach(() => {
  vi.resetAllMocks()
})

/** Opens the "⋯" menu, picks Disconnect and returns the confirmation dialog. */
async function openDisconnectDialog() {
  render(
    <ConnectionMenu
      connectionId={testConnectionId}
      brokerageName="Robinhood"
    />,
  )
  await userEvent.click(
    screen.getByRole("button", { name: "Manage Robinhood" }),
  )
  await userEvent.click(
    await screen.findByRole("menuitem", { name: "Disconnect" }),
  )
  return screen.findByRole("alertdialog", { name: "Disconnect Robinhood?" })
}

describe("ConnectionMenu", () => {
  it("keeps Disconnect out of sight until the menu opens", () => {
    render(
      <ConnectionMenu
        connectionId={testConnectionId}
        brokerageName="Robinhood"
      />,
    )

    expect(
      screen.queryByRole("button", { name: /Disconnect/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("menuitem", { name: "Disconnect" }),
    ).not.toBeInTheDocument()
  })

  it("asks for confirmation before disconnecting", async () => {
    vi.mocked(disconnectBrokerageAction).mockResolvedValue({
      status: "disconnected",
      since: null,
    })
    const dialog = await openDisconnectDialog()

    expect(disconnectBrokerageAction).not.toHaveBeenCalled()
    expect(dialog).toHaveTextContent("You can connect again at any time.")

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Disconnect" }),
    )

    const [, sent] = vi.mocked(disconnectBrokerageAction).mock.calls[0] ?? []
    expect(sent?.get("connectionId")).toBe(testConnectionId)
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Disconnecting from SnapTrade…",
    )
  })

  it("does nothing when the user cancels", async () => {
    const dialog = await openDisconnectDialog()

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" }),
    )

    expect(disconnectBrokerageAction).not.toHaveBeenCalled()
  })

  it("shows why a disconnect failed", async () => {
    vi.mocked(disconnectBrokerageAction).mockResolvedValue({
      status: "error",
      message: "We couldn't reach SnapTrade. Please try again in a minute.",
    })
    const dialog = await openDisconnectDialog()

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Disconnect" }),
    )

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't reach SnapTrade",
    )
  })
})
