import { render } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { Turnstile } from "@/features/auth/captcha/turnstile"
import { CaptchaField } from "../captcha-field"

let turnstile: { [K in keyof Turnstile]: ReturnType<typeof vi.fn> }

beforeEach(() => {
  turnstile = {
    render: vi.fn(() => "widget-1"),
    reset: vi.fn(),
    remove: vi.fn(),
  }
  window.turnstile = turnstile as unknown as Turnstile
})

afterEach(() => {
  delete window.turnstile
})

describe("CaptchaField", () => {
  it("renders nothing without a site key", () => {
    const { container } = render(
      <CaptchaField action="sign-in" resetSignal={0} />,
    )
    expect(container).toBeEmptyDOMElement()
    expect(turnstile.render).not.toHaveBeenCalled()
  })

  it("renders the widget so its token is posted with the form", async () => {
    render(<CaptchaField siteKey="site-key" action="sign-in" resetSignal={0} />)

    await vi.waitFor(() => expect(turnstile.render).toHaveBeenCalled())
    expect(turnstile.render).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.objectContaining({
        sitekey: "site-key",
        action: "sign-in",
        "response-field-name": "cf-turnstile-response",
      }),
    )
  })

  it("asks for a fresh token after each submission, and cleans up", async () => {
    const { rerender, unmount } = render(
      <CaptchaField siteKey="site-key" action="sign-in" resetSignal={1} />,
    )
    await vi.waitFor(() => expect(turnstile.render).toHaveBeenCalled())

    rerender(
      <CaptchaField siteKey="site-key" action="sign-in" resetSignal={2} />,
    )
    expect(turnstile.reset).toHaveBeenCalledWith("widget-1")

    unmount()
    expect(turnstile.remove).toHaveBeenCalledWith("widget-1")
  })
})
