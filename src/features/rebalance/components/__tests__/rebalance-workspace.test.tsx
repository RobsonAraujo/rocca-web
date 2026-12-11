import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { recommendationFixture } from "@/features/rebalance/__tests__/test-utils"

import { toProposal } from "../../proposal"
import { RebalanceWorkspace } from "../rebalance-workspace"

const fetchMock = vi.fn()
const scopes = [
  { value: "all", label: "All accounts", valueCents: 666245 },
  {
    value: "acc-1",
    label: "Robinhood · Individual · ****8443",
    valueCents: 666245,
  },
]

beforeEach(() => vi.stubGlobal("fetch", fetchMock))
afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

function renderWorkspace(aiOn = false) {
  return render(
    <RebalanceWorkspace
      scopes={scopes}
      planSummary="Moderate · Rocca picks the mix"
      aiOn={aiOn}
      aiTier="free"
    />,
  )
}

describe("RebalanceWorkspace", () => {
  it("runs nothing until asked, and says nothing will be traded", () => {
    renderWorkspace()

    expect(screen.getByText("Ready when you are")).toBeInTheDocument()
    expect(screen.getByText(/Nothing is traded/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Edit plan" })).toHaveAttribute(
      "href",
      "/dashboard/plan",
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("shows the proposal: verdict, risk, sources and trades with reasons", async () => {
    const outcome = toProposal(recommendationFixture(), {
      leftOut: [],
      accountsLeftOut: 0,
    })
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "ok", data: outcome })),
    )
    const user = userEvent.setup()
    renderWorkspace()

    await user.click(screen.getByRole("button", { name: "Run proposal" }))

    expect(
      await screen.findByText(
        "This proposal lowers your yearly swing from 30% to 22%",
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText("NVDA: 39% of your money, 61% of your risk"),
    ).toBeInTheDocument()
    expect(
      JSON.parse(
        String((fetchMock.mock.calls[0] as [string, RequestInit])[1].body),
      ),
    ).toEqual({ scope: "all" })

    const nvda = screen.getByRole("button", { name: /NVDA.*\$629\.77/ })
    await user.click(nvda)
    expect(screen.getByText("Drives a lot of your risk")).toBeInTheDocument()
    expect(
      screen.getByRole("link", {
        name: /Nvidia reports record data center revenue/,
      }),
    ).toHaveAttribute("rel", "noopener noreferrer")

    expect(screen.getByText(/MSFT on our free data plan/)).toBeInTheDocument()
    expect(screen.getByText(/Not investment advice/)).toBeInTheDocument()
    expect(
      screen.queryByRole("region", { name: "Rocca's take" }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Run again" })).toBeEnabled()
  })

  it("offers Rocca's take only when AI is on", async () => {
    const outcome = toProposal(recommendationFixture(), {
      leftOut: [],
      accountsLeftOut: 0,
    })
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "ok", data: outcome })),
    )
    const user = userEvent.setup()
    renderWorkspace(true)

    await user.click(screen.getByRole("button", { name: "Run proposal" }))

    const take = await screen.findByRole("region", { name: "Rocca's take" })
    expect(
      within(take).getByRole("button", { name: "Explain this proposal" }),
    ).toBeInTheDocument()
    expect(within(take).getByText(/free AI tier/)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it("explains in plain English unless the user switches it off", async () => {
    const outcome = toProposal(recommendationFixture(), {
      leftOut: [],
      accountsLeftOut: 0,
    })
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: "ok", data: outcome })),
      )
      .mockReturnValueOnce(new Promise(() => {}))
    const user = userEvent.setup()
    renderWorkspace(true)

    await user.click(screen.getByRole("button", { name: "Run proposal" }))
    const take = await screen.findByRole("region", { name: "Rocca's take" })
    expect(
      within(take).getByRole("button", { name: "Explain simply" }),
    ).toHaveAttribute("aria-pressed", "true")
    await user.click(
      within(take).getByRole("button", { name: "Explain this proposal" }),
    )

    const [url, init] = fetchMock.mock.calls[1] as [string, RequestInit]
    expect(url).toBe("/dashboard/rebalance/explain")
    expect(JSON.parse(String(init.body))).toEqual({
      scope: "all",
      style: "simple",
    })
  })

  it("explains a failure with a way forward", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: "error",
          code: "not_connected",
          retryAfterSeconds: null,
        }),
        { status: 409 },
      ),
    )
    const user = userEvent.setup()
    renderWorkspace()

    await user.click(screen.getByRole("button", { name: "Run proposal" }))

    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("Connect a brokerage first")
    expect(
      within(alert).getByRole("link", { name: "Connect a brokerage" }),
    ).toHaveAttribute("href", "/dashboard/brokerages/connect")
  })
})
