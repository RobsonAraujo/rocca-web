import Link from "next/link"

import { BrandLogo } from "@/components/layout/logo"
import { buttonVariants } from "@/components/ui/button"
import { demoCta, landingUi, navLinks } from "@/features/landing/content"
import { DEMO_PATH } from "@/features/preview/constants"
import { cn } from "@/lib/utils"

import { Container } from "./primitives"

const cell =
  "flex items-center px-4 text-sm text-muted-foreground transition-colors duration-300 ease-out-quint outline-none hover:bg-muted hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

/** A header of ruled cells: logo, section links, then the two ways in. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-14 items-stretch">
        <a
          href="#top"
          aria-label={landingUi.homeLabel}
          className="flex items-center pr-5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid md:border-r"
        >
          <BrandLogo className="text-2xl" markClassName="size-6" />
        </a>
        <nav
          aria-label={landingUi.mainNavLabel}
          className="hidden items-stretch md:flex"
        >
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className={cell}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-stretch">
          {/* Phones don't fit both; the hero shows the demo link right there. */}
          <Link
            href={DEMO_PATH}
            className={cn(cell, "hidden border-l text-foreground sm:flex")}
          >
            {demoCta.label}
          </Link>
          <div className="flex items-center sm:border-l sm:pl-4">
            <a href="#waitlist" className={cn(buttonVariants(), "h-9 px-4")}>
              {landingUi.headerCta}
            </a>
          </div>
        </div>
      </Container>
    </header>
  )
}
