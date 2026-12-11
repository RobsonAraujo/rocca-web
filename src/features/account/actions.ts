"use server"

import { z } from "zod"

import { verifySession } from "@/lib/auth/session"

import { getProfileRepository } from "./repository"

export type AiAccessState =
  | { status: "ok"; enabled: boolean }
  | { status: "error"; reason: "signed_out" | "invalid" | "failed" }

/**
 * Turns AI answers on or off for the signed-in user. A public endpoint:
 * the session is checked here, and the database function changes only the
 * caller's own row (migration 0007).
 */
export async function setAiAccessAction(
  enabled: unknown,
): Promise<AiAccessState> {
  const user = await verifySession()
  if (!user) return { status: "error", reason: "signed_out" }

  const parsed = z.boolean().safeParse(enabled)
  if (!parsed.success) return { status: "error", reason: "invalid" }

  try {
    await (await getProfileRepository()).setAiAccess(parsed.data)
    return { status: "ok", enabled: parsed.data }
  } catch (error) {
    console.error("[account] Couldn't change AI access", {
      name: error instanceof Error ? error.name : typeof error,
    })
    return { status: "error", reason: "failed" }
  }
}
