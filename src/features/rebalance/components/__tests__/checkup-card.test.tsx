import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  checkupFixture,
  recommendationFixture,
} from "@/features/rebalance/__tests__/test-utils"

import { toCheckup } from "../../checkup"
import type { CheckupView } from "../../hooks/use-checkup"
import { CheckupCard } from "../checkup-card"

const fetchMock = vi.fn()

beforeEach(() => vi.stubGlobal("fetch", fetchMock))
afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

/** The sample's check-up with every price in. */
function done(): CheckupView {
  const recommendation = {
    ...recommendationFixture(),
    coverage: { unpriced: [], frozen: [], fetching: [] },
  }
  return {
    status: "done",
    outcome: toCheckup(checkupFixture({ recommendation }), {
      leftOut: [],
      accountsLeftOut: 0,
    }),
  }
}

function renderCard(
  view: CheckupView,
  { planSaved = true, aiOn = false } = {},
) {
  const onRun = vi.fn()
  render(
    <CheckupCard
      view={view}
      runId={0}
      planSaved={planSaved}
      aiOn={aiOn}
      aiTier="free"
      onRun={onRun}
      onStop={vi.fn()}
      ask={<button type="button">Ask Rocca about this</button>}
    />,
  )
  return { onRun }
}

describe("CheckupCard", () => {
  it("shows the status, the swing gauge, what else we found, and one next step", () => {
    renderCard(done())

    expect(
      screen.getByRole("heading", { level: 2, name: "Needs attention" }),
    ).toBeInTheDocument()

    const gauge = screen.getByRole("region", {
      name: /Swings more than your plan/,
    })
    expect(gauge).toHaveTextContent(/up or down about 30%/)
    expect(gauge).toHaveTextContent(/aims for about 22%/)
    expect(
      within(gauge).getByRole("img", {
        name: "Yearly swing: you 30%, your plan 22% (fine from 13% to 27%)",
      }),
    ).toBeInTheDocument()
    expect(gauge).toHaveTextContent("8 pts above your plan")
    expect(gauge).toHaveTextContent(
      /above what your plan is fine with \(up to about 27%\)/,
    )
    expect(
      within(gauge).getByRole("button", {
        name: "About “Swings more than your plan”",
      }),
    ).toBeInTheDocument()

    const found = screen.getByRole("list", { name: "What we found" })
    expect(within(found).getAllByRole("listitem")).toHaveLength(2)
    expect(within(found).getByText("NVDA is a big bet")).toBeInTheDocument()
    expect(
      within(found).getByText("30% of your money · 42% of your risk"),
    ).toBeInTheDocument()
    expect(within(found).getByText("23% sits in cash")).toBeInTheDocument()

    const next = screen.getByRole("region", { name: /VOO/ })
    expect(next).toHaveTextContent("Do this next")
    expect(next).toHaveTextContent("about $3,853")
    expect(
      within(next).getByRole("button", { name: "See your 5 moves" }),
    ).toBeInTheDocument()
    expect(
      within(next).getByRole("button", { name: "Ask Rocca about this" }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Not investment advice/)).toBeInTheDocument()
  })

  it("opens every move as numbered steps, with how to place them", async () => {
    const user = userEvent.setup()
    renderCard(done())

    await user.click(screen.getByRole("button", { name: "See your 5 moves" }))

    const sheet = await screen.findByRole("dialog", { name: "Your moves" })
    // Placing them for you is only a preview: shown, never usable.
    expect(
      within(sheet).getByRole("button", {
        name: /Place these trades for me.*Coming soon/,
      }),
    ).toBeDisabled()
    expect(within(sheet).getByText("Step 1:")).toBeInTheDocument()
    expect(
      within(sheet).getByText(/You place each one in your brokerage app/),
    ).toBeInTheDocument()
    expect(within(sheet).getByText("See moves")).toBeInTheDocument()
    expect(within(sheet).getByText("Place for you")).toBeInTheDocument()
    expect(within(sheet).getByText("Confirm with you")).toBeInTheDocument()
    expect(
      within(sheet).getByText(/Nothing runs until you say yes/),
    ).toBeInTheDocument()
    expect(
      within(sheet).getByText(
        "These moves lower your yearly swing from 30% to 22%",
      ),
    ).toBeInTheDocument()
    const take = within(sheet).getByRole("region", { name: "Rocca's take" })
    expect(
      within(take).getByText(/turn on AI to get a written summary/),
    ).toBeInTheDocument()
    expect(
      within(take).queryByRole("button", { name: "Explain these moves" }),
    ).not.toBeInTheDocument()
  })

  it("offers Rocca's take in the panel when AI is on, in plain English by default", async () => {
    fetchMock.mockReturnValueOnce(new Promise(() => {}))
    const user = userEvent.setup()
    renderCard(done(), { aiOn: true })

    await user.click(screen.getByRole("button", { name: "See your 5 moves" }))
    const take = await screen.findByRole("region", { name: "Rocca's take" })
    expect(
      within(take).getByRole("button", { name: "Explain simply" }),
    ).toHaveAttribute("aria-pressed", "true")
    expect(fetchMock).not.toHaveBeenCalled()

    await user.click(
      within(take).getByRole("button", { name: "Explain these moves" }),
    )
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe("/dashboard/rebalance/explain")
    expect(JSON.parse(String(init.body))).toEqual({
      scope: "all",
      style: "simple",
    })
  })

  it("asks for a plan first when none is saved, with the moves a tap away", () => {
    renderCard(done(), { planSaved: false })

    expect(screen.getByRole("link", { name: "Set my plan" })).toHaveAttribute(
      "href",
      "/dashboard/plan",
    )
    expect(
      screen.getByRole("button", { name: "See your 5 moves" }),
    ).toBeInTheDocument()
  })

  it("checks again on request", async () => {
    const user = userEvent.setup()
    const { onRun } = renderCard(done())

    await user.click(screen.getByRole("button", { name: "Check again" }))

    expect(onRun).toHaveBeenCalledOnce()
  })

  it("runs nothing until asked when it isn't automatic", async () => {
    const user = userEvent.setup()
    const { onRun } = renderCard({ status: "waiting" })

    expect(
      screen.getByRole("heading", { name: "Ready for your check-up" }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Check my portfolio" }))

    expect(onRun).toHaveBeenCalledOnce()
  })

  it("explains a failure with a way to try again", async () => {
    const user = userEvent.setup()
    const { onRun } = renderCard({
      status: "error",
      error: {
        status: "error",
        code: "engine_unavailable",
        retryAfterSeconds: null,
      },
    })

    expect(
      screen.getByRole("heading", { level: 2, name: "Not checked yet" }),
    ).toBeInTheDocument()
    const alert = screen.getByRole("alert")
    expect(alert).toHaveTextContent("Our check-up engine is unavailable")
    await user.click(within(alert).getByRole("button", { name: "Try again" }))
    expect(onRun).toHaveBeenCalledOnce()
  })

  it("says so when check-ups are off on this server", () => {
    renderCard({ status: "off" })

    expect(
      screen.getByRole("heading", { name: "Check-ups are off right now" }),
    ).toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})
