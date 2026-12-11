"use client"

import { InfoIcon, LockIcon, PlusIcon, XIcon } from "lucide-react"
import { Suspense, use, useState } from "react"

import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { MAX_LOCKED } from "../constants"
import { planContent } from "../content"
import { tickerSchema } from "../schema"
import type { UntargetedHoldings } from "../types"

const copy = planContent.rules

const DEFAULT = "default"
const MAX_WEIGHTS = [10, 15, 20, 25, 30, 40, 50, 75, 100] as const

const maxWeightItems = [
  { value: DEFAULT, label: copy.maxWeightDefault },
  ...MAX_WEIGHTS.map((percent) => ({
    value: String(percent),
    label: `${percent}%`,
  })),
]

const untargetedItems = [
  { value: "sell", label: copy.untargetedSell },
  { value: "keep", label: copy.untargetedKeep },
]

/** The plan's rules: a cap per holding, what to do outside the targets, tickers never to trade. */
export function PlanRules({
  maxWeightPercent,
  onMaxWeightChange,
  untargeted,
  onUntargetedChange,
  showUntargeted,
  locked,
  held,
  onLockedChange,
  errors,
}: {
  maxWeightPercent: number | null
  onMaxWeightChange: (value: number | null) => void
  untargeted: UntargetedHoldings
  onUntargetedChange: (value: UntargetedHoldings) => void
  /** Only matters with a target mix. */
  showUntargeted: boolean
  locked: readonly string[]
  /** The tickers the user holds: one tap locks one, no typing. */
  held?: Promise<readonly string[]>
  onLockedChange: (locked: string[]) => void
  errors: Record<string, string>
}) {
  const [draft, setDraft] = useState("")
  const [draftError, setDraftError] = useState<string | null>(null)

  function addLocked() {
    const parsed = tickerSchema.safeParse(draft)
    if (!parsed.success) {
      setDraftError(parsed.error.issues[0]?.message ?? null)
      return
    }
    if (!locked.includes(parsed.data)) onLockedChange([...locked, parsed.data])
    setDraft("")
    setDraftError(null)
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-1.5">
        <span id="plan-max-weight" className="text-sm font-medium">
          {copy.maxWeight}
        </span>
        <Select
          items={maxWeightItems}
          value={maxWeightPercent === null ? DEFAULT : String(maxWeightPercent)}
          onValueChange={(value) =>
            onMaxWeightChange(
              !value || value === DEFAULT ? null : Number(value),
            )
          }
        >
          <SelectTrigger
            aria-labelledby="plan-max-weight"
            className="h-11 w-48 rounded-xl px-3.5"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {maxWeightItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showUntargeted && (
        <div className="grid gap-1.5">
          <span id="plan-untargeted" className="text-sm font-medium">
            {copy.untargeted}
          </span>
          <Select
            items={untargetedItems}
            value={untargeted}
            onValueChange={(value) =>
              value && onUntargetedChange(value === "keep" ? "keep" : "sell")
            }
          >
            <SelectTrigger
              aria-labelledby="plan-untargeted"
              className="h-11 w-48 rounded-xl px-3.5"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {untargetedItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="grid gap-2">
        <label htmlFor="plan-locked" className="text-sm font-medium">
          {copy.locked}
        </label>
        <p className="text-xs text-muted-foreground">{copy.lockedHint}</p>
        <p className="flex max-w-prose items-start gap-2 rounded-lg bg-learn/10 px-3 py-2 text-sm text-learn">
          <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          {copy.lockedCaution}
        </p>
        {held && (
          <Suspense fallback={null}>
            <HeldPicks
              held={held}
              locked={locked}
              full={locked.length >= MAX_LOCKED}
              onPick={(ticker) => onLockedChange([...locked, ticker])}
            />
          </Suspense>
        )}
        <div className="flex max-w-sm gap-2">
          <Input
            id="plan-locked"
            value={draft}
            placeholder={copy.lockedPlaceholder}
            autoComplete="off"
            aria-invalid={Boolean(draftError)}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                addLocked()
              }
            }}
            className="h-11 rounded-xl uppercase placeholder:normal-case"
          />
          <Button
            type="button"
            variant="outline"
            onClick={addLocked}
            disabled={locked.length >= MAX_LOCKED}
            className="h-11"
          >
            {copy.lockedAdd}
          </Button>
        </div>
        <FieldError>{draftError ?? errors.locked}</FieldError>
        {locked.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {locked.map((ticker) => (
              <li
                key={ticker}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-control/10 pr-1 pl-3 font-mono text-sm text-control"
              >
                <LockIcon aria-hidden className="size-3.5" />
                {ticker}
                <button
                  type="button"
                  aria-label={copy.lockedRemove(ticker)}
                  onClick={() =>
                    onLockedChange(locked.filter((t) => t !== ticker))
                  }
                  className="relative grid size-6 place-items-center rounded-full after:absolute after:-inset-2 hover:bg-control/15 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <XIcon aria-hidden className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/** The user's own tickers as tap-to-lock chips, so nobody has to type one right. */
function HeldPicks({
  held,
  locked,
  full,
  onPick,
}: {
  held: Promise<readonly string[]>
  locked: readonly string[]
  full: boolean
  onPick: (ticker: string) => void
}) {
  const picks = use(held).filter((ticker) => !locked.includes(ticker))
  if (picks.length === 0) return null
  return (
    <div className="grid gap-1.5">
      <p id="plan-held" className="text-xs text-muted-foreground">
        {copy.heldLabel}
      </p>
      <ul aria-labelledby="plan-held" className="flex flex-wrap gap-2">
        {picks.map((ticker) => (
          <li key={ticker}>
            <button
              type="button"
              aria-label={copy.heldAdd(ticker)}
              disabled={full}
              onClick={() => onPick(ticker)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border px-3 font-mono text-sm transition-colors hover:border-control/40 hover:bg-control/10 hover:text-control focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PlusIcon aria-hidden className="size-3.5" />
              {ticker}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
