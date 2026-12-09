import Link from "next/link"

import { CurrentYear } from "@/components/layout/current-year"
import { BrandLogo } from "@/components/layout/logo"
import { siteConfig } from "@/config/site"
import { footer, landingUi, navLinks } from "@/features/landing/content"
import { cn } from "@/lib/utils"

import { Container, focusRing } from "./primitives"

// 44px tall on touch screens, where these small links sit close together.
const link = cn(
  "inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground sm:min-h-0",
  focusRing,
)

/** A light, quiet footer: the logo, the links, the fine print. */
export function SiteFooter() {
  return (
    <footer className="border-t bg-background">
      <Container className="py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-2">
            <BrandLogo />
            <p className="text-sm text-muted-foreground">{footer.tagline}</p>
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

        <div className="mt-10 border-t pt-6">
          <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
            {footer.disclaimer}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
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
