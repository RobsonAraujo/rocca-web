import { SectionHeading } from "@/components/product/section-heading"
import { IconTile } from "@/components/product/tone"
import type { FeatureId } from "@/features/landing/content"
import { features } from "@/features/landing/content"

import { Section } from "../primitives"
import {
  AccountsVisual,
  ApprovalVisual,
  LearnVisual,
  MovesVisual,
} from "./feature-visuals"

const visuals: Record<FeatureId, () => React.ReactNode> = {
  accounts: AccountsVisual,
  moves: MovesVisual,
  approval: ApprovalVisual,
  learn: LearnVisual,
}

/**
 * Four app tiles: each a white card with a small product vignette on the
 * canvas, its icon, title and text.
 */
export function Features() {
  return (
    <Section id="features" aria-labelledby="features-title">
      <SectionHeading
        eyebrow={features.eyebrow}
        title={features.title}
        id="features-title"
        size="lg"
      />

      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {features.items.map(({ id, icon, title, description }) => {
          const Visual = visuals[id]
          return (
            <li
              key={id}
              className="grid content-start gap-6 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
            >
              <div
                aria-hidden
                className="flex h-60 items-center justify-center rounded-lg bg-canvas p-5"
              >
                <Visual />
              </div>
              <div className="grid gap-3 px-2 pb-3">
                <IconTile icon={icon} tone="brand" />
                <h3 className="text-xl font-semibold tracking-tight">
                  {title}
                </h3>
                <p className="max-w-md leading-relaxed text-pretty text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
