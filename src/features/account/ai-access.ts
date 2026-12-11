import "server-only"

import { connection } from "next/server"

import { getCurrentUser } from "@/lib/auth/session"

import { getProfileRepository } from "./repository"

/*
 * AI answers send the user's holdings to an AI provider: a BETA EXCEPTION to
 * docs/snaptrade-rules.md, rule 3 (SnapTrade's written approval pending).
 * Each user turns it on themselves; it's off by default.
 */

/** For Server Actions and route handlers: throws if it can't be read. */
export async function hasAiAccess(userId: string): Promise<boolean> {
  return (await getProfileRepository()).findAiAccess(userId)
}

/**
 * For rendering: whether the signed-in user turned AI on. Off when it can't
 * be read, so a database hiccup never sends anything to the AI provider.
 * Not cached (not even privately: a stale value would undo the switch on
 * the next visit), so it runs per request, inside <Suspense>.
 */
export async function getAiAccessForCurrentUser(): Promise<boolean> {
  // Supabase reads the clock before its query, which a prerender refuses.
  await connection()
  const user = await getCurrentUser()
  try {
    return await hasAiAccess(user.id)
  } catch (error) {
    console.error("[account] Couldn't read AI access", {
      name: error instanceof Error ? error.name : typeof error,
    })
    return false
  }
}
