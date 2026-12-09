import { BrandMark } from "@/components/layout/logo"
import { finalCta, hero } from "@/features/landing/content"
import { PREVIEW_PATH } from "@/features/preview/constants"
import { WaitlistForm } from "@/features/waitlist/components/waitlist-form"

import { Container } from "../primitives"

/**
 * The last call: a full-bleed Night band with the waitlist. It runs on into
 * the footer, so the page closes on one dark block.
 */
export function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-title"
      className="bg-night text-night-foreground"
    >
      <Container className="grid gap-10 pt-20 pb-16 sm:pt-28 lg:grid-cols-12 lg:items-end lg:gap-x-8">
        <div className="lg:col-span-7">
          <BrandMark className="size-8 text-lichen" />
          <h2 id="final-cta-title" className="mt-8 text-statement text-balance">
            {finalCta.title}
          </h2>
          <p className="mt-4 max-w-lg text-lg text-pretty text-night-muted">
            {finalCta.description}
          </p>
        </div>
        <div className="grid gap-3 lg:col-span-5">
          <WaitlistForm
            variant="pill"
            tone="inverse"
            successHref={PREVIEW_PATH}
          />
          <p className="text-xs text-night-muted">{hero.note}</p>
        </div>
      </Container>
    </section>
  )
}
