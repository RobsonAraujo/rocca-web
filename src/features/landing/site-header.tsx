import Link from "next/link"

import { BrandLogo } from "@/components/layout/logo"
import { buttonVariants } from "@/components/ui/button"
import { demoCta, landingUi, navLinks } from "@/features/landing/content"
import { DEMO_PATH } from "@/features/preview/constants"
import { cn } from "@/lib/utils"

import { HeaderFrame } from "./header-frame"

/** Focus that shows on Night (Lichen) and on the light bar (the ring). */
const focus =
  "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lichen group-data-solid/header:focus-visible:outline-ring"

/** The cells' rules: faint on Night, the usual border on the light bar. */
const rule = "border-night-foreground/10 group-data-solid/header:border-border"

const cell = cn(
  "flex items-center px-4 text-sm text-night-muted transition-colors duration-300 ease-out-quint hover:bg-night-foreground/5 hover:text-night-foreground",
  "group-data-solid/header:text-muted-foreground group-data-solid/header:hover:bg-muted group-data-solid/header:hover:text-foreground",
  focus,
)

/**
 * A header of ruled cells across the full width: logo, section links, then
 * the two ways in. At the top it has no surface of its own: it sits on the
 * Night hero in light type, with the logo and the button in Lichen. Once
 * the page scrolls it becomes a light, blurred bar (see HeaderFrame).
 */
export function SiteHeader() {
  return (
    <HeaderFrame
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b text-night-foreground transition-[background-color,border-color,color] duration-300 ease-out-quint",
        rule,
        "data-solid:bg-background/90 data-solid:text-foreground data-solid:backdrop-blur-xl data-solid:backdrop-saturate-150",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[90rem] items-stretch px-4 sm:px-6 lg:px-10">
        <a
          href="#top"
          aria-label={landingUi.homeLabel}
          className={cn("flex items-center pr-6 md:border-r", rule, focus)}
        >
          <BrandLogo
            className="gap-2.5 text-[1.625rem]"
            markClassName="size-8 text-lichen transition-colors duration-300 group-data-solid/header:text-brand"
          />
        </a>
        <nav
          aria-label={landingUi.mainNavLabel}
          className="hidden items-stretch md:flex"
        >
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className={cn(cell, "px-5")}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-stretch">
          {/* Phones don't fit both; the hero shows the demo link right there. */}
          <Link
            href={DEMO_PATH}
            className={cn(
              cell,
              rule,
              "hidden border-l px-5 text-night-foreground group-data-solid/header:text-foreground sm:flex",
            )}
          >
            {demoCta.label}
          </Link>
          <div className={cn("flex items-center sm:border-l sm:pl-5", rule)}>
            <a
              href="#waitlist"
              className={cn(
                buttonVariants(),
                "h-10 bg-lichen px-5 text-night hover:bg-lichen/90 focus-visible:border-night focus-visible:ring-lichen",
                "group-data-solid/header:bg-primary group-data-solid/header:text-primary-foreground group-data-solid/header:hover:bg-primary/90 group-data-solid/header:focus-visible:border-ring group-data-solid/header:focus-visible:ring-ring/50",
              )}
            >
              {landingUi.headerCta}
            </a>
          </div>
        </div>
      </div>
    </HeaderFrame>
  )
}
