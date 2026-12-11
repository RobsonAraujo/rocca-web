// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest"

import { verifySession } from "@/lib/auth/session"

import { setAiAccessAction } from "../actions"
import { getProfileRepository } from "../repository"

vi.mock("@/lib/auth/session", () => ({ verifySession: vi.fn() }))
vi.mock("../repository", () => ({ getProfileRepository: vi.fn() }))

const repository = {
  findById: vi.fn(),
  findAiAccess: vi.fn(),
  setAiAccess: vi.fn(),
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe("setAiAccessAction", () => {
  it("turns AI on for the signed-in user", async () => {
    vi.mocked(verifySession).mockResolvedValue({
      id: "u1",
      email: "a@b.c",
      emailLinkSignInAt: null,
    })
    vi.mocked(getProfileRepository).mockResolvedValue(repository)

    await expect(setAiAccessAction(true)).resolves.toEqual({
      status: "ok",
      enabled: true,
    })
    expect(repository.setAiAccess).toHaveBeenCalledWith(true)
  })

  it("refuses without a session or with a non-boolean, without writing", async () => {
    vi.mocked(verifySession).mockResolvedValue(null)
    await expect(setAiAccessAction(true)).resolves.toEqual({
      status: "error",
      reason: "signed_out",
    })

    vi.mocked(verifySession).mockResolvedValue({
      id: "u1",
      email: "a@b.c",
      emailLinkSignInAt: null,
    })
    await expect(setAiAccessAction("yes")).resolves.toEqual({
      status: "error",
      reason: "invalid",
    })
    expect(repository.setAiAccess).not.toHaveBeenCalled()
  })

  it("reports a failed write generically", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.mocked(verifySession).mockResolvedValue({
      id: "u1",
      email: "a@b.c",
      emailLinkSignInAt: null,
    })
    vi.mocked(getProfileRepository).mockResolvedValue({
      ...repository,
      setAiAccess: vi.fn().mockRejectedValue(new Error("permission denied")),
    })

    await expect(setAiAccessAction(false)).resolves.toEqual({
      status: "error",
      reason: "failed",
    })
  })
})
