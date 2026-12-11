import { eyebrowClass } from "@/components/product/section-heading"

import { planContent as copy } from "../content"
import {
  getHeldTickersForCurrentUser,
  getPlanForCurrentUser,
} from "../page-data"

import { PlanForm } from "./plan-form"

/** The plan editor's page: the saved plan, or the defaults. */
export async function PlanPage() {
  // Not awaited: the form shows at once and the picks stream in.
  const held = getHeldTickersForCurrentUser()
  const plan = await getPlanForCurrentUser()
  return (
    <div className="grid max-w-3xl gap-8">
      <header className="grid animate-rise gap-2">
        <p className={eyebrowClass}>{copy.eyebrow}</p>
        <h1 className="text-title">{copy.title}</h1>
        <p className="max-w-prose text-pretty text-muted-foreground">
          {copy.lede}
        </p>
      </header>
      <PlanForm plan={plan} held={held} />
    </div>
  )
}
