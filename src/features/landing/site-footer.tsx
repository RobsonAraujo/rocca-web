import Link from "next/link"

import { CurrentYear } from "@/components/layout/current-year"
import { BrandLogo } from "@/components/layout/logo"
import { siteConfig } from "@/config/site"
import { footer, landingUi, navLinks } from "@/features/landing/content"
import { cn } from "@/lib/utils"

import { Container, focusRing } from "./primitives"

// 44px tall on touch screens, where these small links sit close together.
// The focus outline is Lichen: the brand ring is too dark to see on Night.
const link = cn(
  "inline-flex min-h-11 items-center text-night-foreground/80 transition-colors duration-300 ease-out-quint hover:text-lichen sm:min-h-0",
  focusRing,
  "focus-visible:outline-lichen",
)

/** Continues the closing Night band: the logo, the links, the fine print. */
export function SiteFooter() {
  return (
    <footer className="bg-night text-night-foreground">
      <Container className="pb-12">
        <div className="flex flex-col gap-8 border-t border-night-foreground/15 py-10 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-2">
            <BrandLogo markClassName="text-lichen" />
            <p className="text-sm text-night-muted">{footer.tagline}</p>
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

        <div className="border-t border-night-foreground/15 pt-6">
          <p className="max-w-3xl text-xs leading-relaxed text-night-muted">
            {footer.disclaimer}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-night-muted">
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
      </Container>
    </footer>
  )
}
