"use client"

import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { routes } from "@/config/routes"
import {
  type AiTierStatus,
  CheckupCard,
  checkupContent,
  type HomeCheckupView,
  nextStepOutline,
  useCheckup,
} from "@/features/rebalance"

import { dashboardContent } from "../content"
import { checkupProgressOf, pathFor, pathIsOpen } from "../path"

import { GuideAskButton } from "./guide-ask-button"
import { TomorrowRail } from "./tomorrow-rail"
import { YourPath } from "./your-path"

const copy = dashboardContent.path

/**
 * The home's guide: the path (where the user is) over today's check-up
 * (what to do now). They share the check-up's state, so "Check again"
 * moves the path too. With no brokerage yet, the path's first step is the
 * only thing to do.
 */
export function HomeGuide({
  home,
  aiOn,
  aiTier,
}: {
  home: Exclude<HomeCheckupView, { status: "unavailable" }>
  aiOn: boolean
  aiTier: AiTierStatus
}) {
  if (home.status === "not_connected") {
    return (
      <YourPath
        steps={pathFor({
          connected: false,
          planSaved: home.planSaved,
          checkup: "none",
        })}
        action={
          <StepLink href={routes.connectBrokerage}>{copy.connect}</StepLink>
        }
      />
    )
  }
  return <ConnectedGuide home={home} aiOn={aiOn} aiTier={aiTier} />
}

function ConnectedGuide({
  home,
  aiOn,
  aiTier,
}: {
  home: Extract<HomeCheckupView, { status: "connected" }>
  aiOn: boolean
  aiTier: AiTierStatus
}) {
  const { state, runId, run, stop } = useCheckup(home.checkup)
  const steps = pathFor({
    connected: true,
    planSaved: home.planSaved,
    checkup: checkupProgressOf(state),
  })
  // The check-up card offers its own next step; without one (engine off),
  // the path offers saving the plan.
  const planIsNext =
    state.status === "off" && steps.some((s) => s.current && s.id === "plan")

  return (
    <div className="grid gap-8">
      {!pathIsOpen(steps) && <TomorrowRail />}
      <YourPath
        steps={steps}
        action={
          planIsNext && <StepLink href={routes.plan}>{copy.plan}</StepLink>
        }
      />
      <CheckupCard
        view={state}
        runId={runId}
        planSaved={home.planSaved}
        aiOn={aiOn}
        aiTier={aiTier}
        onRun={run}
        onStop={stop}
        ask={
          <GuideAskButton
            question={checkupContent.askQuestion}
            className={nextStepOutline}
          >
            {checkupContent.ask}
          </GuideAskButton>
        }
      />
    </div>
  )
}

function StepLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={buttonVariants({
        size: "lg",
        className: "h-12 w-full press sm:w-fit sm:px-6",
      })}
    >
      {children}
      <ArrowRightIcon aria-hidden />
    </Link>
  )
}
