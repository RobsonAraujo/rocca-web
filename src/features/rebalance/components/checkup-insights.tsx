import type { CSSProperties } from "react"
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

/** Bar fill for "you", keyed by severity (full names for Tailwind). */
const YOU_BAR: Record<InsightSeverity, string> = {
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
 * What the check-up found: a yearly-swing verdict (plain words, you-vs-plan
 * bars, a one-line delta), then every other finding as a compact chip below it.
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
  const tone = toneClasses[TONE[insight.severity]]
  const now = formatShare(insight.now)
  const plan = formatShare(insight.plan)
  const low = formatShare(insight.plan * PLAN_SWING_BAND.low)
  const high = formatShare(insight.plan * PLAN_SWING_BAND.high)
  const band =
    insight.code === "risk_above_plan"
      ? gauge.aboveBand(high)
      : insight.code === "risk_below_plan"
        ? gauge.belowBand(low)
        : gauge.inBand(low, high)
  const pts = Math.round(Math.abs(insight.now - insight.plan) * 100)
  const delta =
    pts === 0
      ? gauge.deltaEven
      : insight.now > insight.plan
        ? gauge.deltaAbove(String(pts))
        : gauge.deltaBelow(String(pts))
  // Same scale for both bars so lengths compare directly.
  const scale = Math.max(insight.now, insight.plan, 0.01)

  return (
    <section
      aria-labelledby="risk-gauge-title"
      className="grid gap-5 rounded-xl border p-5"
    >
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-6">
        <div className="grid gap-1.5">
          <p
            className={cn(
              "flex items-center gap-1.5 font-mono text-eyebrow uppercase",
              tone.text,
            )}
          >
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
          <p className="max-w-prose text-sm text-pretty text-muted-foreground">
            {text.explain(now, plan)}
          </p>
        </div>
        <div className="grid justify-items-start gap-0.5 sm:justify-items-end">
          <p className={cn("text-display tabular-nums", tone.text)}>{now}</p>
          <p className="max-w-40 text-xs text-pretty text-muted-foreground sm:text-right">
            {gauge.unit}
          </p>
        </div>
      </div>

      <div
        role="img"
        aria-label={gauge.summary(now, plan, low, high)}
        className="grid gap-3"
      >
        <SwingBar
          label={gauge.you}
          value={now}
          share={insight.now / scale}
          fill={YOU_BAR[insight.severity]}
          valueClass={tone.text}
          index={0}
        />
        <SwingBar
          label={gauge.plan}
          value={plan}
          share={insight.plan / scale}
          fill="bg-foreground/20"
          valueClass="text-muted-foreground"
          index={1}
        />
      </div>

      <div className="grid gap-1 border-t pt-3">
        <p className={cn("text-sm font-semibold tabular-nums", tone.text)}>
          {delta}
        </p>
        <p className="text-sm text-pretty text-muted-foreground">{band}</p>
      </div>
    </section>
  )
}

/** One labeled bar: name, track, fill, and the percent at the end. */
function SwingBar({
  label,
  value,
  share,
  fill,
  valueClass,
  index,
}: {
  label: string
  value: string
  share: number
  fill: string
  valueClass: string
  index: number
}) {
  return (
    <div className="grid grid-cols-[5rem_minmax(0,1fr)_3.25rem] items-center gap-3">
      <span className="font-mono text-eyebrow text-muted-foreground uppercase">
        {label}
      </span>
      <div className="h-3.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full animate-grow-x rounded-full", fill)}
          style={
            {
              width: `${Math.max(share * 100, 2)}%`,
              "--i": index,
            } as CSSProperties
          }
        />
      </div>
      <span
        className={cn(
          "text-right font-mono text-sm font-semibold tabular-nums",
          valueClass,
        )}
      >
        {value}
      </span>
    </div>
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
