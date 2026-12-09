import { SectionHeading } from "@/components/product/section-heading"
import type { FeatureId } from "@/features/landing/content"
import { features } from "@/features/landing/content"

import { indexLabel, Section } from "../primitives"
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

/** A 2×2 grid split by hairlines, no cards: index, vignette, title, text. */
export function Features() {
  return (
    <Section id="features" aria-labelledby="features-title">
      <SectionHeading
        index="02"
        eyebrow={features.eyebrow}
        title={features.title}
        id="features-title"
        size="lg"
      />

      <ul className="mt-14 grid border-t md:grid-cols-2">
        {features.items.map(({ id, title, description }, position) => {
          const Visual = visuals[id]
          return (
            <li
              key={id}
              className="grid content-start gap-6 border-b py-8 md:p-10 md:odd:border-r md:odd:pl-0 md:even:pr-0"
            >
              <span
                aria-hidden
                className="font-mono text-sm text-muted-foreground"
              >
                {indexLabel(position)}
              </span>
              <div
                aria-hidden
                className="flex h-56 items-center justify-center rounded-lg bg-canvas p-5"
              >
                <Visual />
              </div>
              <div className="grid gap-2">
                <h3 className="font-display text-section">{title}</h3>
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
