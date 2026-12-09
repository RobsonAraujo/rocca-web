import { SectionHeading } from "@/components/product/section-heading"
import { StepMarker } from "@/components/product/step-marker"
import { howItWorks } from "@/features/landing/content"
import { cn } from "@/lib/utils"

import { Section } from "../primitives"

/**
 * Three step cards. Step 1 is filled in the brand color: it's where the
 * visitor is right now.
 */
export function HowItWorks() {
  return (
    <Section id="how-it-works" aria-labelledby="how-it-works-title">
      <SectionHeading
        eyebrow={howItWorks.eyebrow}
        title={howItWorks.title}
        id="how-it-works-title"
        size="lg"
      />

      <ol className="mt-12 grid gap-4 md:grid-cols-3">
        {howItWorks.steps.map((step, position) => (
          <li
            key={step.title}
            className="grid content-start gap-4 rounded-xl bg-card p-6 ring-1 ring-foreground/10 sm:p-7"
          >
            {/* The <ol> already announces the order; the number is visual. */}
            <StepMarker
              index={position}
              className={cn(
                "size-10 text-base",
                position === 0 && "bg-brand text-brand-foreground",
              )}
            />
            <h3 className="text-xl font-semibold tracking-tight">
              {step.title}
            </h3>
            <p className="leading-relaxed text-pretty text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
