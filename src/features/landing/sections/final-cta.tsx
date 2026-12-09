import { BrandMark } from "@/components/layout/logo"
import { finalCta, hero } from "@/features/landing/content"
import { PREVIEW_PATH } from "@/features/preview/constants"
import { WaitlistForm } from "@/features/waitlist/components/waitlist-form"

import { Container } from "../primitives"

/** The last call: a rounded Night panel with the app icon and the waitlist. */
export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="pb-20 sm:pb-28">
      <Container>
        <div className="grid justify-items-center gap-6 rounded-3xl bg-night px-6 py-16 text-center text-night-foreground sm:px-12 sm:py-20">
          <BrandMark className="size-16" />
          <div className="grid gap-3">
            <h2 id="final-cta-title" className="text-statement text-balance">
              {finalCta.title}
            </h2>
            <p className="max-w-md text-lg text-pretty text-night-muted">
              {finalCta.description}
            </p>
          </div>
          <div className="grid w-full max-w-md justify-items-center gap-3">
            <WaitlistForm
              variant="pill"
              tone="inverse"
              successHref={PREVIEW_PATH}
            />
            <p className="text-xs text-night-muted">{hero.note}</p>
          </div>
        </div>
      </Container>
    </section>
  )
}
