import { productionTheme } from "@/components/layout/theme"
import { Toaster } from "@/components/ui/sonner"

import { Faq } from "./sections/faq"
import { Features } from "./sections/features"
import { FinalCta } from "./sections/final-cta"
import { Hero } from "./sections/hero"
import { HowItWorks } from "./sections/how-it-works"
import { LiveNews } from "./sections/live-news"
import { Principles } from "./sections/principles"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"

/**
 * The landing page in the Strata identity (docs/decisions/0005): a serif
 * hero and the simulated brief, ruled sections numbered 01–04, then one
 * Forest band (the last call and the footer) closing on the wordmark.
 *
 * `news` is a slot for the live news card: the page passes it, so the
 * landing never fetches anything itself.
 */
export function Landing({ news }: { news?: React.ReactNode } = {}) {
  return (
    <div
      {...productionTheme}
      className="flex min-h-svh flex-col bg-background text-foreground selection:bg-lichen selection:text-forest"
    >
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Principles />
        {news && <LiveNews>{news}</LiveNews>}
        <Features />
        <HowItWorks />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <Toaster theme="light" position="top-center" />
    </div>
  )
}
