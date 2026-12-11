import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { GuideDialog, GuidePanel } from "../guide-dialog"
import { GuideEntry } from "../guide-entry"
import { GuideProvider } from "../guide-provider"

vi.mock("@/features/account/actions", () => ({ setAiAccessAction: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))

const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

/** The card and the dialog it opens, AI on or off for this user. */
function renderEntry(aiOn: boolean) {
  return render(
    <GuideProvider>
      <GuideEntry canAsk={aiOn} />
      <GuideDialog>
        <GuidePanel firstName={null} aiOn={aiOn} aiTier="paid" available />
      </GuideDialog>
    </GuideProvider>,
  )
}

describe("GuideEntry", () => {
  it("opens Ask Rocca from its question field", async () => {
    const user = userEvent.setup()
    renderEntry(true)

    const card = screen.getByRole("region", { name: "Ask Rocca" })
    expect(card).toHaveTextContent("What do you want to know about your money?")
    await user.click(
      within(card).getByRole("button", {
        name: /Ask Rocca about your money/,
      }),
    )

    expect(
      await screen.findByRole("dialog", { name: "Ask Rocca" }),
    ).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("asks a starter right away when AI is on", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: "ok",
          data: {
            answer: "You hold 12 funds.",
            show: [],
            proposal: null,
            ai: { tier: "paid", waitedSeconds: 0, elapsedSeconds: 1 },
          },
        }),
      ),
    )
    renderEntry(true)

    await user.click(
      within(
        screen.getByRole("list", { name: "Questions to start with" }),
      ).getByRole("button", { name: "What's in my accounts?" }),
    )

    const dialog = await screen.findByRole("dialog", { name: "Ask Rocca" })
    expect(
      await within(dialog).findByText("You hold 12 funds."),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it("leaves a starter in the question field when AI is off", async () => {
    const user = userEvent.setup()
    renderEntry(false)

    await user.click(
      within(
        screen.getByRole("list", { name: "Questions to start with" }),
      ).getByRole("button", { name: "How risky is my portfolio?" }),
    )

    const dialog = await screen.findByRole("dialog", { name: "Ask Rocca" })
    expect(
      within(dialog).getByRole("textbox", { name: "Your question" }),
    ).toHaveValue("How risky is my portfolio?")
    expect(
      within(dialog).getByRole("switch", { name: "AI answers (beta)" }),
    ).not.toBeChecked()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
