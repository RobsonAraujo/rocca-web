import "server-only"

import { cacheLife } from "next/cache"
import { connection } from "next/server"

import { readPortfolio } from "@/features/brokerage/server"
import { getCurrentUser } from "@/lib/auth/session"
import { getServerEnv } from "@/lib/env"

import type { CheckupState, HomeCheckupView } from "./checkup"
import { AUTO_CHECKUP } from "./constants"
import { feedbackForError, feedbackForProblem } from "./errors"
import { heldTickersOf } from "./held-tickers"
import { getPortfolioEngine } from "./providers"
import { getPlanRepository } from "./repository"
import { type HomeCheckup, homeCheckupFor, planFor } from "./service"
import type { AiTierStatus, InvestmentPlan } from "./types"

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
      `${LOG} ROCCA_ENGINE_URL isn't set: the check-up and Ask Rocca are off. See .env.example.`,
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

/**
 * The tickers the signed-in user holds, for the plan's "Never trade" picks.
 * Read live like the rest of the portfolio; on any trouble there are just
 * no picks, and the field still takes a typed ticker.
 */
export async function getHeldTickersForCurrentUser(): Promise<string[]> {
  await connection()
  const user = await getCurrentUser()
  if (!user) return []
  try {
    const read = await readPortfolio(user.id)
    return read.status === "ok" ? heldTickersOf(read.portfolio) : []
  } catch (error) {
    console.warn(`${LOG} Couldn't read holdings for the plan's picks`, {
      name: error instanceof Error ? error.name : typeof error,
    })
    return []
  }
}

/** The signed-in user's plan (saved or the defaults). For rendering. */
export async function getPlanForCurrentUser(): Promise<InvestmentPlan> {
  await connection()
  const user = await getCurrentUser()
  return planFor(user.id, { plans: await getPlanRepository() })
}

let warnedAutoCheckup = false

/**
 * The home's check-up of every account, and how far along the user is
 * (connected, plan saved). For rendering, inside <Suspense>: it waits on
 * the brokerage and the engine. Never throws for them: a failure becomes
 * a state the home can show.
 */
export async function getHomeCheckupForCurrentUser(): Promise<HomeCheckupView> {
  await connection()
  const user = await getCurrentUser()
  if (AUTO_CHECKUP && !warnedAutoCheckup) {
    warnedAutoCheckup = true
    console.warn(
      `${LOG} Demo: the home runs the check-up unprompted (AUTO_CHECKUP). Not allowed by SnapTrade rule 5 until they confirm; see docs/red-flags.md.`,
    )
  }

  let home: HomeCheckup
  try {
    home = await homeCheckupFor(
      user.id,
      { auto: AUTO_CHECKUP },
      {
        readPortfolio,
        plans: await getPlanRepository(),
        engine: getPortfolioEngine(getServerEnv()),
      },
    )
  } catch (error) {
    // The brokerage read failed: the portfolio section shows the error.
    feedbackForError(error, LOG)
    return { status: "unavailable" }
  }
  if (home.status !== "connected") return home
  return { ...home, checkup: checkupStateOf(home.checkup) }
}

/** The service's run as the browser gets it: problems as feedback codes, logged. */
function checkupStateOf(
  run: Extract<HomeCheckup, { status: "connected" }>["checkup"],
): CheckupState {
  switch (run.status) {
    case "problem":
      return { status: "error", error: feedbackForProblem(run.problem) }
    case "failed":
      return { status: "error", error: feedbackForError(run.error, LOG) }
    default:
      return run
  }
}
