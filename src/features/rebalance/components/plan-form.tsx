"use client"

import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { eyebrowClass } from "@/components/product/section-heading"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

import { savePlanAction } from "../actions"
import { RISK_PROFILES } from "../constants"
import { planContent as copy, riskProfileContent } from "../content"
import { inputFromPlan, type PlanInput, planInputSchema } from "../schema"
import type { InvestmentPlan, PlanMode, RiskProfile } from "../types"

import { PlanRules } from "./plan-rules"
import { PlanTargets, type TargetDraft } from "./plan-targets"

type Draft = Omit<PlanInput, "targets"> & { targets: TargetDraft[] }

/** Rows get ids target-1…n here; rows added later continue from n + 1. */
function draftFrom(plan: InvestmentPlan): Draft {
  const input = inputFromPlan(plan)
  return {
    ...input,
    targets: input.targets.map((t, index) => ({
      id: `target-${index + 1}`,
      name: t.name,
      percent: String(t.percent),
    })),
  }
}

/** The draft as the schema expects it: percentages typed as text become numbers. */
function inputFrom(draft: Draft): unknown {
  return {
    ...draft,
    targets: draft.targets.map((t) => ({
      name: t.name,
      percent: t.percent.trim() === "" ? Number.NaN : Number(t.percent),
    })),
  }
}

/**
 * The plan editor. Validates as the server does before sending, so most
 * mistakes show up at once; the server validates again (it's a public
 * endpoint) and RLS keeps the write to the user's own row.
 */
export function PlanForm({
  plan,
  held,
}: {
  plan: InvestmentPlan
  /** The tickers the user holds, as picks for "Never trade". */
  held?: Promise<readonly string[]>
}) {
  const counter = useRef(plan.targets.length)
  const newId = () => `target-${(counter.current += 1)}`
  const [draft, setDraft] = useState<Draft>(() => draftFrom(plan))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, startTransition] = useTransition()
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))

  function save(event: React.FormEvent) {
    event.preventDefault()
    const input = inputFrom(draft)
    const parsed = planInputSchema.safeParse(input)
    if (!parsed.success) {
      const next: Record<string, string> = {}
      for (const issue of parsed.error.issues)
        next[issue.path.join(".")] ??= issue.message
      setErrors(next)
      toast.error(copy.errors.invalid)
      return
    }
    startTransition(async () => {
      const result = await savePlanAction(parsed.data)
      if (result.status === "saved") {
        setErrors({})
        toast.success(copy.saved)
      } else {
        setErrors(result.fieldErrors)
        toast.error(result.message)
      }
    })
  }

  return (
    <form onSubmit={save} noValidate className="grid gap-10">
      <fieldset className="grid gap-3">
        <legend className={cn(eyebrowClass, "mb-3")}>{copy.risk.legend}</legend>
        <RadioGroup
          value={draft.riskProfile}
          onValueChange={(value) => set("riskProfile", value as RiskProfile)}
          className="grid gap-3 sm:grid-cols-3"
        >
          {RISK_PROFILES.map((profile) => {
            const item = riskProfileContent[profile]
            return (
              <FieldLabel
                key={profile}
                htmlFor={`risk-${profile}`}
                className="cursor-pointer rounded-xl"
              >
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>{item.label}</FieldTitle>
                    <FieldDescription>
                      <span className="font-mono text-foreground">
                        {item.swing}
                      </span>{" "}
                      {copy.risk.swing}. {item.description}
                    </FieldDescription>
                  </FieldContent>
                  <RadioGroupItem value={profile} id={`risk-${profile}`} />
                </Field>
              </FieldLabel>
            )
          })}
        </RadioGroup>
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className={cn(eyebrowClass, "mb-3")}>{copy.mode.legend}</legend>
        <RadioGroup
          value={draft.mode}
          onValueChange={(value) => set("mode", value as PlanMode)}
          className="grid gap-3 sm:grid-cols-2"
        >
          {(["model", "targets"] as const).map((mode) => (
            <FieldLabel
              key={mode}
              htmlFor={`mode-${mode}`}
              className="cursor-pointer rounded-xl"
            >
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>{copy.mode[mode]}</FieldTitle>
                  <FieldDescription>
                    {copy.mode[`${mode}Hint`]}
                  </FieldDescription>
                </FieldContent>
                <RadioGroupItem value={mode} id={`mode-${mode}`} />
              </Field>
            </FieldLabel>
          ))}
        </RadioGroup>
      </fieldset>

      {draft.mode === "targets" && (
        <fieldset className="grid gap-3">
          <legend className={cn(eyebrowClass, "mb-3")}>
            {copy.targets.legend}
          </legend>
          <PlanTargets
            targets={draft.targets}
            onChange={(targets) => set("targets", targets)}
            errors={errors}
            newId={newId}
          />
        </fieldset>
      )}

      <fieldset className="grid gap-3">
        <legend className={cn(eyebrowClass, "mb-3")}>
          {copy.rules.legend}
        </legend>
        <PlanRules
          maxWeightPercent={draft.maxWeightPercent}
          onMaxWeightChange={(value) => set("maxWeightPercent", value)}
          untargeted={draft.untargetedHoldings}
          onUntargetedChange={(value) => set("untargetedHoldings", value)}
          showUntargeted={draft.mode === "targets"}
          locked={draft.locked}
          held={held}
          onLockedChange={(locked) => set("locked", locked)}
          errors={errors}
        />
      </fieldset>

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="h-11 press px-6"
        >
          {pending ? copy.saving : copy.save}
        </Button>
        <FieldError>
          {Object.keys(errors).length > 0 ? copy.errors.invalid : null}
        </FieldError>
      </div>
    </form>
  )
}
