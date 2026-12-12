import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { checkupFixture } from "@/features/rebalance/__tests__/test-utils"
import { toCheckup } from "@/features/rebalance/checkup"

import { GuideProvider, useGuide } from "../guide-provider"
import { HomeGuide } from "../home-guide"

const outcome = toCheckup(checkupFixture(), { leftOut: [], accountsLeftOut: 0 })

/** What's waiting in Ask Rocca's question field. */
function Draft() {
  const { conversations } = useGuide()
  return <output aria-label="Draft">{conversations.draft}</output>
}

function renderGuide(home: React.ComponentProps<typeof HomeGuide>["home"]) {
  return render(
    <GuideProvider>
      <HomeGuide home={home} aiOn={false} aiTier="free" />
      <Draft />
    </GuideProvider>,
  )
}

describe("HomeGuide", () => {
  it("with no brokerage, shows the path and its one next step only", () => {
    renderGuide({ status: "not_connected", planSaved: false })

    const path = screen.getByRole("region", { name: "Your path" })
    expect(
      within(path).getByRole("link", { name: "Connect a brokerage" }),
    ).toHaveAttribute("href", "/dashboard/brokerages/connect")
    expect(screen.queryByText("Today's check-up")).not.toBeInTheDocument()
  })

  it("once the check-up has run, the path makes way for where Rocca is going", () => {
    renderGuide({
      status: "connected",
      planSaved: true,
      checkup: { status: "done", outcome },
    })

    expect(
      screen.getByRole("heading", { level: 2, name: "Needs attention" }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole("region", { name: "Your path" }),
    ).not.toBeInTheDocument()
    const tomorrow = screen.getByRole("region", {
      name: "See where we're going",
    })
    expect(
      within(tomorrow).getByRole("button", { name: /See where we're going/ }),
    ).toHaveAttribute("aria-expanded", "false")
    expect(tomorrow).not.toHaveTextContent(/Morning brief/)
  })

  it("opens a new chat about the check-up without sending anything", async () => {
    const user = userEvent.setup()
    renderGuide({
      status: "connected",
      planSaved: true,
      checkup: { status: "done", outcome },
    })

    await user.click(
      screen.getByRole("button", { name: "Ask Rocca about this" }),
    )

    expect(screen.getByRole("status", { name: "Draft" })).toHaveTextContent(
      "Walk me through my check-up",
    )
  })

  it("offers to set the plan from the path when check-ups are off", () => {
    renderGuide({
      status: "connected",
      planSaved: false,
      checkup: { status: "off" },
    })

    expect(
      within(screen.getByRole("region", { name: "Your path" })).getByRole(
        "link",
        { name: "Set my plan" },
      ),
    ).toHaveAttribute("href", "/dashboard/plan")
  })
})
