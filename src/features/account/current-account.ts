import "server-only"

import { cacheLife } from "next/cache"

import { getCurrentUser } from "@/lib/auth/session"

import { accountContent } from "./content"
import { getProfileRepository, type Profile } from "./repository"

/** What the UI needs about the signed-in account. Nothing else leaves the server. */
export type CurrentAccount = {
  fullName: string | null
  /** The name, or the email when there's no name. */
  label: string
}

export function toCurrentAccount(
  user: { email: string | null },
  profile: Profile | null,
): CurrentAccount {
  const fullName = profile?.fullName ?? null
  return {
    fullName,
    label: fullName ?? user.email ?? accountContent.fallbackLabel,
  }
}

/**
 * The signed-in account, or a redirect to sign-in. Private cache, like
 * getCurrentUser: kept in this browser only, so the app shell prefetches.
 */
export async function getCurrentAccount(): Promise<CurrentAccount> {
  "use cache: private"
  cacheLife("minutes")

  const user = await getCurrentUser()
  return toCurrentAccount(user, await loadProfile(user.id))
}

/** The name is decoration: if it can't load, show the email instead of failing the page. */
async function loadProfile(userId: string) {
  try {
    return await (await getProfileRepository()).findById(userId)
  } catch (error) {
    console.error("[account] Failed to load the profile", error)
    return null
  }
}
