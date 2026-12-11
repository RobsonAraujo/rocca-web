import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DEFAULT_PLAN } from "../../service"
import { PlanForm } from "../plan-form"

const savePlanAction = vi.hoisted(() => vi.fn())
vi.mock("@/features/rebalance/actions", () => ({ savePlanAction }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

afterEach(() => savePlanAction.mockReset())

describe("PlanForm", () => {
  it("saves a target mix as percentages and locked tickers", async () => {
    savePlanAction.mockResolvedValue({ status: "saved", plan: DEFAULT_PLAN })
    const user = userEvent.setup()
    render(<PlanForm plan={DEFAULT_PLAN} />)

    await user.click(screen.getByRole("radio", { name: /Aggressive/ }))
    await user.click(
      screen.getByRole("radio", { name: /Follow my target mix/ }),
    )
    await user.click(screen.getByRole("button", { name: "Add target" }))
    await user.type(
      screen.getByRole("textbox", { name: "Fund or ticker" }),
      "S&P 500",
    )
    await user.type(screen.getByRole("textbox", { name: /^Share/ }), "60")
    await user.type(
      screen.getByRole("textbox", { name: "Never trade" }),
      "aapl{Enter}",
    )
    expect(screen.getByText("AAPL")).toBeInTheDocument()
    expect(screen.getByText(/60% assigned · Cash 40%/)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Save plan" }))

    await waitFor(() =>
      expect(savePlanAction).toHaveBeenCalledWith({
        riskProfile: "aggressive",
        mode: "targets",
        targets: [{ name: "S&P 500", percent: 60 }],
        untargetedHoldings: "sell",
        maxWeightPercent: null,
        locked: ["AAPL"],
      }),
    )
  })

  it("doesn't send a mix over 100%, and says why", async () => {
    const user = userEvent.setup()
    render(
      <PlanForm
        plan={{
          ...DEFAULT_PLAN,
          mode: "targets",
          targets: [{ name: "VOO", weight: 0.8 }],
        }}
      />,
    )

    await user.click(screen.getByRole("button", { name: "Add target" }))
    const names = screen.getAllByRole("textbox", { name: "Fund or ticker" })
    await user.type(names[1]!, "BND")
    const shares = screen.getAllByRole("textbox", { name: /^Share/ })
    await user.type(shares[1]!, "30")
    await user.click(screen.getByRole("button", { name: "Save plan" }))

    expect(
      await screen.findByText("Targets add up to more than 100%."),
    ).toBeInTheDocument()
    expect(savePlanAction).not.toHaveBeenCalled()
  })

  it("locks a held ticker with one tap, and warns to add only what you're sure of", async () => {
    savePlanAction.mockResolvedValue({ status: "saved", plan: DEFAULT_PLAN })
    const user = userEvent.setup()
    // One promise, as the server passes it: a new one each render would
    // suspend again.
    const held = Promise.resolve(["NVDA", "VOO"])
    await act(async () => {
      render(<PlanForm plan={DEFAULT_PLAN} held={held} />)
    })

    expect(screen.getByText(/Only add one if you're sure/)).toBeInTheDocument()
    await user.click(
      await screen.findByRole("button", { name: "Never trade NVDA" }),
    )
    expect(
      screen.queryByRole("button", { name: "Never trade NVDA" }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Stop locking NVDA" }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Save plan" }))
    await waitFor(() =>
      expect(savePlanAction).toHaveBeenCalledWith(
        expect.objectContaining({ locked: ["NVDA"] }),
      ),
    )
  })
})
