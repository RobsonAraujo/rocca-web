import { ArrowRightIcon, LockIcon } from "lucide-react"
import Link from "next/link"

import { demoCta, hero } from "@/features/landing/content"
import { DEMO_PATH, PREVIEW_PATH } from "@/features/preview/constants"
import { WaitlistForm } from "@/features/waitlist/components/waitlist-form"

import { Container, rise } from "../primitives"
import { ProductShowcase } from "./product-showcase"

/** Renders the title with `hero.emphasis` highlighted in the brand color. */
function HeroTitle() {
  const index = hero.title.indexOf(hero.emphasis)
  if (index === -1) return <>{hero.title}</>

  return (
    <>
      {hero.title.slice(0, index)}
      <span data-slot="hero-emphasis" className="text-lichen">
        {hero.emphasis}
      </span>
      {hero.title.slice(index + hero.emphasis.length)}
    </>
  )
}

/**
 * The page opens on a full-bleed Night band, like an app's launch screen,
 * with the header sitting on it (see SiteHeader): a chip, the headline, one line, the waitlist capsule and the demo link,
 * then the product itself (a phone with the simulated brief) rising out of
 * the band's bottom edge.
 */
export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="overflow-hidden bg-night text-night-foreground"
    >
      {/* The top padding clears the fixed header, which sits on this band. */}
      <Container className="grid justify-items-center pt-30 text-center sm:pt-36">
        <p className="inline-flex h-8 animate-rise items-center gap-2 rounded-full bg-night-raised px-3.5 text-sm font-medium">
          <span
            aria-hidden
            className="size-2 rounded-full bg-lichen ring-4 ring-lichen/20"
          />
          {hero.eyebrow}
        </p>
        <h1
          id="hero-title"
          className="mt-7 max-w-[15ch] animate-rise text-hero text-balance"
          style={rise(1)}
        >
          <HeroTitle />
        </h1>
        <p
          className="mt-6 max-w-2xl animate-rise text-lg leading-relaxed text-pretty text-night-muted"
          style={rise(2)}
        >
          {hero.description}
        </p>

        <div
          id="waitlist"
          className="mt-9 grid w-full max-w-md animate-rise scroll-mt-24 justify-items-center gap-3"
          style={rise(3)}
        >
          <WaitlistForm
            variant="pill"
            tone="inverse"
            successHref={PREVIEW_PATH}
          />
          <p className="flex items-center gap-1.5 text-xs text-night-muted">
            <LockIcon className="size-3.5 shrink-0" aria-hidden />
            {hero.note}
          </p>
        </div>

        {/* For visitors who want to look before they join (e.g. investors). */}
        <div
          className="mt-5 flex animate-rise flex-wrap items-center justify-center gap-x-3 gap-y-1"
          style={rise(4)}
        >
          <Link
            href={DEMO_PATH}
            className="group inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-semibold transition-colors outline-none hover:text-lichen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lichen focus-visible:outline-solid"
          >
            {demoCta.label}
            <ArrowRightIcon
              aria-hidden
              className="size-4 text-lichen transition-transform group-hover:translate-x-0.5"
            />
          </Link>
          <span className="text-sm text-night-muted">{demoCta.note}</span>
        </div>
      </Container>

      <Container className="mt-12 sm:mt-16">
        <ProductShowcase />
      </Container>
    </section>
  )
}
