"use client"

import { PlusIcon, XIcon } from "lucide-react"

import {
  type BarSegment,
  SegmentedBar,
} from "@/components/product/segmented-bar"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { MAX_TARGETS } from "../constants"
import { planContent } from "../content"

const copy = planContent.targets

export type TargetDraft = { id: string; name: string; percent: string }

const SHADES = [
  "bg-brand-900 text-white",
  "bg-brand-700 text-white",
  "bg-brand-500 text-white",
  "bg-brand-300 text-foreground",
] as const

/** The typed percentages that are numbers, for the live total. */
export function assignedPercent(targets: readonly TargetDraft[]): number {
  return targets.reduce((sum, target) => {
    const value = Number(target.percent)
    return Number.isFinite(value) && value > 0 ? sum + value : sum
  }, 0)
}

/**
 * The target mix as editable rows (a fund or ticker and its share) above a
 * live bar of the mix, with what's left over shown as cash.
 */
export function PlanTargets({
  targets,
  onChange,
  errors,
  newId,
}: {
  targets: readonly TargetDraft[]
  onChange: (targets: TargetDraft[]) => void
  /** Messages by path, e.g. "targets.1.name". */
  errors: Record<string, string>
  newId: () => string
}) {
  const assigned = assignedPercent(targets)
  const cash = Math.max(0, 100 - assigned)
  const segments: BarSegment[] = [
    ...targets
      .map((target, index) => ({
        key: target.id,
        share: Math.max(0, Number(target.percent) || 0) / 100,
        className: SHADES[index % SHADES.length] ?? SHADES[0],
        label: target.name,
      }))
      .filter((segment) => segment.share > 0),
    ...(cash > 0
      ? [
          {
            key: "cash",
            share: cash / 100,
            className: "hatch text-foreground",
            label: copy.cash,
          },
        ]
      : []),
  ]
  const update = (id: string, patch: Partial<TargetDraft>) =>
    onChange(
      targets.map((target) =>
        target.id === id ? { ...target, ...patch } : target,
      ),
    )

  return (
    <div className="grid gap-4">
      <SegmentedBar
        segments={segments}
        label={copy.mixLabel(
          segments
            .map((s) => `${s.label} ${Math.round(s.share * 1000) / 10}%`)
            .join(", "),
        )}
        className="h-10 rounded-md"
      />
      <p
        className={cn(
          "font-mono text-eyebrow uppercase",
          assigned > 100 ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {copy.total(`${Math.round(assigned * 10) / 10}%`)} · {copy.cash}{" "}
        {Math.round(cash * 10) / 10}%
      </p>

      <ul className="grid gap-3">
        {targets.map((target, index) => {
          const nameError = errors[`targets.${index}.name`]
          const percentError = errors[`targets.${index}.percent`]
          return (
            <li key={target.id} className="grid gap-1">
              <div className="flex items-start gap-2">
                <div className="grid flex-1 gap-1">
                  <label htmlFor={`${target.id}-name`} className="sr-only">
                    {copy.name}
                  </label>
                  <Input
                    id={`${target.id}-name`}
                    value={target.name}
                    placeholder={copy.namePlaceholder}
                    aria-invalid={Boolean(nameError)}
                    autoComplete="off"
                    onChange={(event) =>
                      update(target.id, { name: event.target.value })
                    }
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="relative w-28">
                  <label htmlFor={`${target.id}-percent`} className="sr-only">
                    {copy.percent} {target.name}
                  </label>
                  <Input
                    id={`${target.id}-percent`}
                    value={target.percent}
                    inputMode="decimal"
                    aria-invalid={Boolean(percentError)}
                    onChange={(event) =>
                      update(target.id, { percent: event.target.value })
                    }
                    className="h-11 rounded-xl pr-8 text-right tabular-nums"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground"
                  >
                    %
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={copy.remove(target.name)}
                  onClick={() =>
                    onChange(targets.filter((t) => t.id !== target.id))
                  }
                  className="size-11 rounded-xl"
                >
                  <XIcon aria-hidden />
                </Button>
              </div>
              <FieldError>{nameError ?? percentError}</FieldError>
            </li>
          )
        })}
      </ul>

      <FieldError>{errors.targets}</FieldError>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={targets.length >= MAX_TARGETS}
          onClick={() =>
            onChange([...targets, { id: newId(), name: "", percent: "" }])
          }
        >
          <PlusIcon aria-hidden />
          {copy.add}
        </Button>
        <p className="text-xs text-muted-foreground">{copy.names}</p>
      </div>
    </div>
  )
}
