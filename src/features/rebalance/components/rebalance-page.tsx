import { PlugZapIcon } from "lucide-react"
import Link from "next/link"

import { Notice } from "@/components/product/notice"
import { eyebrowClass } from "@/components/product/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { routes } from "@/config/routes"
import { getAiAccessForCurrentUser } from "@/features/account/server"

import { rebalanceContent as copy } from "../content"
import { planSummaryOf } from "../format"
import {
  getEngineAiTier,
  getPlanForCurrentUser,
  getScopeOptionsForCurrentUser,
  isEngineConfigured,
} from "../page-data"

import { RebalanceWorkspace } from "./rebalance-workspace"

/**
 * The Rebalance page. Reads the plan, the accounts (live, for the picker)
 * and whether AI is on; the proposal itself only runs when the user asks.
 */
export async function RebalancePage() {
  if (!isEngineConfigured()) {
    return (
      <RebalanceFrame>
        <Notice
          tone="attention"
          icon={PlugZapIcon}
          title={copy.unavailable.title}
        >
          {copy.unavailable.body}
        </Notice>
      </RebalanceFrame>
    )
  }

  const [plan, scopes, aiOn, aiTier] = await Promise.all([
    getPlanForCurrentUser(),
    getScopeOptionsForCurrentUser(),
    getAiAccessForCurrentUser(),
    getEngineAiTier(),
  ])

  if (scopes.status !== "ok") {
    const feedback =
      scopes.status === "not_connected"
        ? copy.feedback.not_connected
        : copy.feedback.brokerage_unavailable
    return (
      <RebalanceFrame>
        <Notice
          tone="attention"
          icon={PlugZapIcon}
          title={feedback.title}
          action={
            scopes.status === "not_connected" && (
              <Link
                href={routes.connectBrokerage}
                className={buttonVariants({ size: "sm" })}
              >
                {copy.connect}
              </Link>
            )
          }
        >
          {feedback.body}
        </Notice>
      </RebalanceFrame>
    )
  }

  return (
    <RebalanceFrame>
      <RebalanceWorkspace
        scopes={scopes.options}
        planSummary={planSummaryOf(plan)}
        aiOn={aiOn}
        aiTier={aiTier}
      />
    </RebalanceFrame>
  )
}

function RebalanceFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid max-w-4xl gap-8">
      <header className="grid animate-rise gap-2">
        <p className={eyebrowClass}>{copy.eyebrow}</p>
        <h1 className="text-title">{copy.title}</h1>
        <p className="max-w-prose text-pretty text-muted-foreground">
          {copy.lede}
        </p>
      </header>
      {children}
    </div>
  )
}
