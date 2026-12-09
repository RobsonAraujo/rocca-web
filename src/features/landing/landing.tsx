import { productionTheme } from "@/components/layout/theme"
import { Toaster } from "@/components/ui/sonner"

import { AgentBand } from "./sections/agent-band"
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
 * The landing page in the App identity (docs/decisions/0006). Night bands
 * and the light canvas alternate: a full-bleed Night hero with the app on a
 * phone, principle chips, the news and feature tiles, a Night band where
 * Rocca speaks, step cards and the FAQ, then one Night block for the last
 * call and the footer.
 *
 * `news` is a slot for the live news card: the page passes it, so the
 * landing never fetches anything itself.
 */
export function Landing({ news }: { news?: React.ReactNode } = {}) {
  return (
    <div
      {...productionTheme}
      className="flex min-h-svh flex-col bg-background text-foreground selection:bg-lichen selection:text-foreground"
    >
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Principles />
        {news && <LiveNews>{news}</LiveNews>}
        <Features />
        <AgentBand />
        <HowItWorks />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <Toaster theme="light" position="top-center" />
    </div>
  )
}
