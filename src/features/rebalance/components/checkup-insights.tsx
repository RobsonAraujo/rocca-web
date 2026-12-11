import {
  BanknoteIcon,
  CircleCheckIcon,
  LayersIcon,
  type LucideIcon,
  TargetIcon,
} from "lucide-react"

import { InfoTip } from "@/components/product/info-tip"
import { IconTile, type Tone, toneClasses } from "@/components/product/tone"
import { cn } from "@/lib/utils"

import type { CheckupInsight, InsightSeverity } from "../checkup"
import { PLAN_SWING_BAND } from "../constants"
import { checkupContent } from "../content"
import { formatShare, formatSpread } from "../format"

const copy = checkupContent.insights
const gauge = checkupContent.gauge
const stats = checkupContent.stats

/** Status is never color alone: every insight also has its icon and words. */
const TONE: Record<InsightSeverity, Tone> = {
  attention: "attention",
  info: "learn",
  ok: "brand",
}

const MARKER: Record<InsightSeverity, string> = {
  attention: "bg-attention",
  info: "bg-learn",
  ok: "bg-brand",
}

type RiskInsight = Extract<
  CheckupInsight,
  { code: "risk_above_plan" | "risk_below_plan" | "risk_on_plan" }
>
type OtherInsight = Exclude<CheckupInsight, RiskInsight>

function isRisk(insight: CheckupInsight): insight is RiskInsight {
  return insight.code.startsWith("risk_")
}

/**
 * What the check-up found: the yearly swing as a gauge (you against your
 * plan's band), and every other finding as a compact chip below it.
 */
export function CheckupInsights({
  insights,
}: {
  insights: readonly CheckupInsight[]
}) {
  const risk = insights.find(isRisk)
  const others = insights.filter(
    (insight): insight is OtherInsight => !isRisk(insight),
  )
  return (
    <div className="grid content-start gap-4">
      {risk && <RiskGauge insight={risk} />}
      {others.length > 0 && (
        <ul aria-label={copy.label} className="grid gap-2 sm:grid-cols-2">
          {others.map((insight) => (
            <InsightChip key={insight.code} insight={insight} />
          ))}
        </ul>
      )}
    </div>
  )
}

function RiskGauge({ insight }: { insight: RiskInsight }) {
  const text = copy[insight.code]
  const now = formatShare(insight.now)
  const plan = formatShare(insight.plan)
  const low = insight.plan * PLAN_SWING_BAND.low
  const high = insight.plan * PLAN_SWING_BAND.high
  const scale = Math.max(insight.now, high, 0.01) * 1.2
  const at = (value: number) => Math.min(Math.max(value / scale, 0), 1)

  return (
    <section
      aria-labelledby="risk-gauge-title"
      className="grid gap-5 rounded-xl border p-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="grid gap-1.5">
          <p className="flex items-center gap-1.5 font-mono text-eyebrow text-muted-foreground uppercase">
            {gauge.label}
            <InfoTip label={copy.info(gauge.label)}>{gauge.explain}</InfoTip>
          </p>
          <h3
            id="risk-gauge-title"
            className="flex items-center gap-1.5 text-card-title text-balance"
          >
            {text.title}
            <InfoTip label={copy.info(text.title)}>
              {text.explain(now, plan)}
            </InfoTip>
          </h3>
        </div>
        <p
          aria-hidden
          className={cn(
            "text-display tabular-nums",
            toneClasses[TONE[insight.severity]].text,
          )}
        >
          {now}
        </p>
      </div>

      <div
        role="img"
        aria-label={gauge.summary(
          now,
          plan,
          formatShare(low),
          formatShare(high),
        )}
        className="relative h-16"
      >
        <GaugeLabel at={at(insight.now)} className="top-0 font-medium">
          {gauge.you} {now}
        </GaugeLabel>
        <div className="absolute inset-x-0 top-7 h-3 rounded-full bg-muted">
          <div
            className="absolute inset-y-0 rounded-full bg-brand/15"
            style={{
              left: `${at(low) * 100}%`,
              width: `${(at(high) - at(low)) * 100}%`,
            }}
          />
          <div
            className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-brand"
            style={{ left: `${at(insight.plan) * 100}%` }}
          />
          <div
            className={cn(
              "absolute top-1/2 size-5 -translate-1/2 rounded-full ring-4 ring-background",
              MARKER[insight.severity],
            )}
            style={{ left: `${at(insight.now) * 100}%` }}
          />
        </div>
        <GaugeLabel
          at={at(insight.plan)}
          className="bottom-0 text-muted-foreground"
        >
          {gauge.plan} {plan}
        </GaugeLabel>
      </div>
    </section>
  )
}

/** A label pinned to a point on the track that never runs off its ends. */
function GaugeLabel({
  at,
  className,
  children,
}: {
  at: number
  className?: string
  children: React.ReactNode
}) {
  const align =
    at < 0.15 ? "" : at > 0.85 ? "-translate-x-full" : "-translate-x-1/2"
  return (
    <span
      aria-hidden
      className={cn(
        "absolute text-xs whitespace-nowrap tabular-nums",
        align,
        className,
      )}
      style={{ left: `${at * 100}%` }}
    >
      {children}
    </span>
  )
}

type ChipView = {
  icon: LucideIcon
  title: string
  explain: string
  stat?: string
}

function InsightChip({ insight }: { insight: OtherInsight }) {
  const view = chipOf(insight)
  return (
    <li className="flex items-start gap-3 rounded-xl border p-3">
      <IconTile icon={view.icon} tone={TONE[insight.severity]} />
      <div className="grid min-w-0 gap-0.5">
        <p className="flex min-h-5 items-center gap-1.5 text-sm font-medium text-balance">
          {view.title}
          <InfoTip label={copy.info(view.title)}>{view.explain}</InfoTip>
        </p>
        {view.stat && (
          <p className="text-sm text-muted-foreground tabular-nums">
            {view.stat}
          </p>
        )}
      </div>
    </li>
  )
}

function chipOf(insight: OtherInsight): ChipView {
  switch (insight.code) {
    case "concentrated":
      return {
        icon: TargetIcon,
        title: copy.concentrated.title(insight.ticker),
        explain: copy.concentrated.explain(
          insight.ticker,
          formatShare(insight.cap),
          insight.capIsYours,
        ),
        stat: stats.concentrated(
          formatShare(insight.weight),
          formatShare(insight.riskShare),
        ),
      }
    case "few_holdings":
      return {
        icon: LayersIcon,
        title: copy.few_holdings.title,
        explain: copy.few_holdings.explain(
          formatSpread(insight.now),
          formatSpread(insight.plan),
        ),
        stat: stats.few_holdings(
          formatSpread(insight.now),
          formatSpread(insight.plan),
        ),
      }
    case "high_cash":
      return {
        icon: BanknoteIcon,
        title: copy.high_cash.title(formatShare(insight.now)),
        explain: copy.high_cash.explain(formatShare(insight.plan)),
        stat: stats.high_cash(formatShare(insight.plan)),
      }
    case "on_plan":
      return {
        icon: CircleCheckIcon,
        title: copy.on_plan.title,
        explain: copy.on_plan.explain,
      }
  }
}
