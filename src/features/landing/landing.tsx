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
 * The landing page in the App identity (docs/decisions/0006): a centered
 * hero with the app on a phone, principle chips, the news, feature tiles,
 * a dark band where Rocca speaks, step cards, the FAQ, then a Night panel
 * for the last call and a light footer.
 *
 * `news` is a slot for the live news card: the page passes it, so the
 * landing never fetches anything itself.
 */
export function Landing({ news }: { news?: React.ReactNode } = {}) {
  return (
    <div
      {...productionTheme}
      className="flex min-h-svh flex-col bg-background text-foreground selection:bg-brand-200"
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
