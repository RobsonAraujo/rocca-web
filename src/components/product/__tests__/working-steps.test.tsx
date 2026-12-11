import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { progressAt, WorkingSteps } from "../working-steps"

const steps = [
  { label: "Reading your accounts", at: 0 },
  { label: "Measuring risk", at: 2 },
  { label: "Writing your answer", at: 4 },
]
const notices = [
  { after: 10, text: "Our AI runs on a free tier during beta." },
  { after: 60, text: "Almost there." },
]

describe("progressAt", () => {
  it("picks the step in progress and the latest notice due", () => {
    expect(progressAt(0, steps, notices)).toEqual({ active: 0, notice: null })
    expect(progressAt(3, steps, notices)).toEqual({ active: 1, notice: null })
    expect(progressAt(30, steps, notices)).toEqual({
      active: 2,
      notice: "Our AI runs on a free tier during beta.",
    })
    expect(progressAt(61, steps, notices).notice).toBe("Almost there.")
  })
})

describe("WorkingSteps", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-10T12:00:00Z") })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("moves through the steps, explains a long wait and offers to stop", async () => {
    const onStop = vi.fn()
    render(
      <WorkingSteps
        steps={steps}
        notices={notices}
        startedAt={Date.now()}
        onStop={onStop}
        stopNote="It still counts."
      />,
    )

    expect(screen.getByText("Reading your accounts")).toBeInTheDocument()
    expect(screen.queryByText("Measuring risk")).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: "Stop waiting" }),
    ).not.toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(11_000)
    })

    expect(screen.getByText("Writing your answer")).toBeInTheDocument()
    expect(
      screen.getByText("Our AI runs on a free tier during beta."),
    ).toBeInTheDocument()
    expect(screen.getByText("11 s")).toBeInTheDocument()

    vi.useRealTimers()
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Stop waiting" }))
    expect(onStop).toHaveBeenCalledOnce()
    expect(screen.getByText("It still counts.")).toBeInTheDocument()
  })
})
