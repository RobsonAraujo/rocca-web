import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { startBrokerageConnectionAction } from "@/features/brokerage/actions"
import { brokerageContent } from "@/features/brokerage/content"

import { ConnectBrokerage } from "../connect-brokerage"

vi.mock("@/features/brokerage/actions", () => ({
  startBrokerageConnectionAction: vi.fn(),
}))

const termsUrl = "https://snaptrade.com/terms-and-conditions"
const copy = brokerageContent.connect

describe("ConnectBrokerage", () => {
  it("asks for consent with an unticked box and a separate Agree button", () => {
    render(
      <ConnectBrokerage
        state={{ status: "ready", hasAcceptedTerms: false, termsUrl }}
      />,
    )

    expect(
      screen.getByRole("heading", { name: copy.title }),
    ).toBeInTheDocument()
    const checkbox = screen.getByRole("checkbox", {
      name: /I agree to SnapTrade's End User Terms/,
    })
    expect(checkbox).not.toBeChecked()
    expect(
      screen.getByRole("button", { name: "Agree and Continue" }),
    ).toBeInTheDocument()
    const terms = screen.getByRole("link", { name: /End User Terms/ })
    expect(terms).toHaveAttribute("href", termsUrl)
    expect(terms).toHaveAttribute("target", "_blank")
    expect(
      screen.getByRole("link", { name: "Privacy Policy" }),
    ).toHaveAttribute("href", "/privacy")
  })

  it("explains what connecting means before anything else", () => {
    render(
      <ConnectBrokerage
        state={{ status: "ready", hasAcceptedTerms: false, termsUrl }}
      />,
    )

    for (const point of copy.points) {
      expect(screen.getByText(point)).toBeInTheDocument()
    }
  })

  it("skips the checkbox once the user has accepted the current terms", () => {
    render(
      <ConnectBrokerage
        state={{ status: "ready", hasAcceptedTerms: true, termsUrl }}
      />,
    )

    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Continue to SnapTrade" }),
    ).toBeInTheDocument()
  })

  it("sends the ticked box to the server", async () => {
    vi.mocked(startBrokerageConnectionAction).mockResolvedValue({
      status: "error",
      message: "We couldn't reach SnapTrade. Please try again in a minute.",
    })
    render(
      <ConnectBrokerage
        state={{ status: "ready", hasAcceptedTerms: false, termsUrl }}
      />,
    )

    await userEvent.click(screen.getByRole("checkbox"))
    await userEvent.click(
      screen.getByRole("button", { name: "Agree and Continue" }),
    )

    const [, sent] =
      vi.mocked(startBrokerageConnectionAction).mock.calls[0] ?? []
    expect(sent?.get("agree")).toBe("on")
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't reach SnapTrade",
    )
  })

  it("says when connections are unavailable, with no form", () => {
    render(<ConnectBrokerage state={{ status: "unavailable" }} />)

    expect(
      screen.getByText(brokerageContent.unavailable.title),
    ).toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})
