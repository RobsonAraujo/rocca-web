import { ArrowRightIcon } from "lucide-react"

import { SectionHeading } from "@/components/product/section-heading"
import { liveNews } from "@/features/landing/content"
import { cn } from "@/lib/utils"

import { Section, focusRing } from "../primitives"

/**
 * Headlines for the sample portfolio, right under the hero: proof that the
 * product reads real news. The card comes in as `children` from the page,
 * so the landing itself never fetches anything.
 */
export function LiveNews({ children }: { children: React.ReactNode }) {
  return (
    <Section id="live-news" aria-labelledby="live-news-title">
      <SectionHeading
        index="01"
        eyebrow={liveNews.eyebrow}
        title={liveNews.title}
        description={liveNews.description}
        id="live-news-title"
        size="lg"
      />

      <div className="mt-12">{children}</div>

      <a
        href="#waitlist"
        className={cn(
          "mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand transition-colors duration-300 ease-out-quint hover:text-foreground",
          focusRing,
        )}
      >
        {liveNews.cta}
        <ArrowRightIcon className="size-4" aria-hidden />
      </a>
    </Section>
  )
}
