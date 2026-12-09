import { SectionHeading } from "@/components/product/section-heading"
import { howItWorks } from "@/features/landing/content"
import { cn } from "@/lib/utils"

import { indexLabel, Section } from "../primitives"

/**
 * Three steps on top rules, each led by a large serif numeral. Step 1 is
 * in the brand color: it's where the visitor is right now.
 */
export function HowItWorks() {
  return (
    <Section id="how-it-works" aria-labelledby="how-it-works-title">
      <SectionHeading
        index="03"
        eyebrow={howItWorks.eyebrow}
        title={howItWorks.title}
        id="how-it-works-title"
        size="lg"
      />

      <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
        {howItWorks.steps.map((step, position) => (
          <li
            key={step.title}
            className="grid content-start gap-4 border-t border-foreground pt-5"
          >
            {/* The <ol> already announces the order; the numeral is visual. */}
            <span
              aria-hidden
              className={cn(
                "font-display text-statement leading-none",
                position === 0 ? "text-brand" : "text-foreground/25",
              )}
            >
              {indexLabel(position)}
            </span>
            <h3 className="text-xl font-medium tracking-tight">{step.title}</h3>
            <p className="max-w-xs leading-relaxed text-pretty text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
