import Link from "next/link"

import { CurrentYear } from "@/components/layout/current-year"
import { BrandLogo } from "@/components/layout/logo"
import { siteConfig } from "@/config/site"
import { footer, landingUi, navLinks } from "@/features/landing/content"
import { cn } from "@/lib/utils"

import { Container, focusRing } from "./primitives"

// 44px tall on touch screens, where these small links sit close together.
const link = cn(
  "inline-flex min-h-11 items-center text-forest-foreground/80 transition-colors duration-300 ease-out-quint hover:text-lichen sm:min-h-0",
  focusRing,
)

/** Continues the Forest band and signs off with the wordmark. */
export function SiteFooter() {
  return (
    <footer className="overflow-hidden bg-forest text-forest-foreground">
      <Container>
        <div className="flex flex-col gap-8 border-t border-forest-foreground/15 py-10 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-2">
            <BrandLogo
              className="text-2xl"
              markClassName="size-6 text-lichen"
            />
            <p className="text-sm text-forest-muted">{footer.tagline}</p>
          </div>
          <nav
            aria-label={landingUi.footerNavLabel}
            className="flex flex-wrap gap-x-7 gap-y-2 text-sm sm:pt-1"
          >
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} className={link}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="border-t border-forest-foreground/15 pt-6">
          <p className="max-w-3xl text-xs leading-relaxed text-forest-muted">
            {footer.disclaimer}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-forest-muted">
            <p>
              © <CurrentYear /> {siteConfig.name}. {landingUi.rights}
            </p>
            <nav aria-label={landingUi.legalNavLabel} className="flex gap-x-5">
              {footer.legalLinks.map((item) => (
                <Link key={item.href} href={item.href} className={link}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/*
         * The sign-off: the name across the whole column, its baseline on
         * the page's bottom edge (the line box leaves 0.06em below it).
         */}
        <div className="@container mt-12">
          <p
            aria-hidden
            className="-mb-[0.06em] -ml-[0.02em] font-display text-wordmark text-lichen select-none"
          >
            {siteConfig.name}
          </p>
        </div>
      </Container>
    </footer>
  )
}
