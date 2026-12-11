import "server-only"

import { cacheLife } from "next/cache"
import { connection } from "next/server"

import { readPortfolio } from "@/features/brokerage/server"
import { getCurrentUser } from "@/lib/auth/session"
import { getServerEnv } from "@/lib/env"

import { feedbackForError, PortfolioReadError } from "./errors"
import { getPortfolioEngine } from "./providers"
import { getPlanRepository } from "./repository"
import { scopeOptions } from "./scope"
import { planFor } from "./service"
import type { AiTierStatus, InvestmentPlan, ScopeOption } from "./types"

/*
 * What the pages render with. Every function reads the session itself.
 * Those that read user data call connection() first: they run per request,
 * never in a prerender (Supabase reads the clock before its query, which a
 * prerender refuses), and they aren't cached, so a saved plan shows at once.
 */

const LOG = "[rebalance]"

let warnedNotConfigured = false

/**
 * Whether proposals can run on this server at all. When they can't, the UI
 * only says "off", so the server log says why, once per process.
 */
export function isEngineConfigured(): boolean {
  const configured = Boolean(getServerEnv().ROCCA_ENGINE_URL)
  if (!configured && !warnedNotConfigured) {
    warnedNotConfigured = true
    console.warn(
      `${LOG} ROCCA_ENGINE_URL isn't set: Rebalance and Ask Rocca are off. See .env.example.`,
    )
  }
  return configured
}

/**
 * Which AI tier the engine runs on, so the UI can warn about free-tier waits
 * before anyone asks. Not user data; cached for 5 minutes.
 */
export async function getEngineAiTier(): Promise<AiTierStatus> {
  "use cache"
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 })

  const engine = getPortfolioEngine(getServerEnv())
  if (!engine) return "none"
  try {
    return (await engine.health()).ai_tier
  } catch (error) {
    console.warn(`${LOG} Couldn't read the engine's health`, {
      name: error instanceof Error ? error.name : typeof error,
    })
    return "unknown"
  }
}

/** The signed-in user's plan (saved or the defaults). For rendering. */
export async function getPlanForCurrentUser(): Promise<InvestmentPlan> {
  await connection()
  const user = await getCurrentUser()
  return planFor(user.id, { plans: await getPlanRepository() })
}

export type ScopeState =
  | { status: "ok"; options: ScopeOption[] }
  | { status: "not_connected" }
  | { status: "brokerage_unavailable" }

/**
 * The scope picker's options, from the portfolio read live (values only
 * for the labels; nothing is kept). For rendering, inside <Suspense>.
 */
export async function getScopeOptionsForCurrentUser(): Promise<ScopeState> {
  await connection()
  const user = await getCurrentUser()
  try {
    const read = await readPortfolio(user.id)
    if (read.status === "unavailable")
      return { status: "brokerage_unavailable" }
    if (read.status === "not_connected") return { status: "not_connected" }
    return { status: "ok", options: scopeOptions(read.portfolio) }
  } catch (error) {
    // Logs it safely, as for a proposal.
    feedbackForError(new PortfolioReadError(error), LOG)
    return { status: "brokerage_unavailable" }
  }
}
