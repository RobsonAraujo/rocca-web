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
      <span data-slot="hero-emphasis" className="text-brand">
        {hero.emphasis}
      </span>
      {hero.title.slice(index + hero.emphasis.length)}
    </>
  )
}

/**
 * A serif headline, then one ruled row with the three things to do next
 * (read, join, look), then the simulated brief on a pale field.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title">
      <Container className="pt-16 sm:pt-24">
        <p className="flex animate-rise items-center gap-2 font-mono text-eyebrow text-muted-foreground uppercase">
          <span aria-hidden className="size-1.5 rounded-full bg-brand" />
          {hero.eyebrow}
        </p>
        <h1
          id="hero-title"
          className="mt-6 max-w-[18ch] animate-rise font-display text-hero text-balance"
          style={rise(1)}
        >
          <HeroTitle />
        </h1>

        <div
          className="mt-12 grid animate-rise gap-8 border-t border-foreground pt-6 lg:mt-16 lg:grid-cols-12 lg:gap-x-8"
          style={rise(2)}
        >
          <p className="max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground lg:col-span-5">
            {hero.description}
          </p>
          <div id="waitlist" className="grid scroll-mt-24 gap-3 lg:col-span-4">
            <WaitlistForm variant="ruled" successHref={PREVIEW_PATH} />
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <LockIcon className="size-3.5 shrink-0" aria-hidden />
              {hero.note}
            </p>
          </div>
          {/* For visitors who want to look before they join (e.g. investors). */}
          <div className="grid content-start gap-1 lg:col-span-3 lg:border-l lg:pl-8">
            <Link
              href={DEMO_PATH}
              className="inline-flex min-h-11 w-fit items-center gap-2 text-base font-medium text-foreground transition-colors duration-300 ease-out-quint outline-none hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              {demoCta.label}
              <ArrowRightIcon aria-hidden className="size-4 text-brand" />
            </Link>
            <span className="text-sm text-muted-foreground">
              {demoCta.note}
            </span>
          </div>
        </div>
      </Container>

      <div className="mt-16 bg-canvas py-12 sm:mt-20 sm:py-16 lg:py-20">
        <Container>
          <ProductShowcase />
        </Container>
      </div>
    </section>
  )
}
