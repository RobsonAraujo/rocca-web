import Link from "next/link"

import { BrandLogo } from "@/components/layout/logo"
import { productionTheme } from "@/components/layout/theme"
import { GhostStrata } from "@/components/product/strata-bar"
import { routes } from "@/config/routes"
import { siteConfig } from "@/config/site"

const homeLink =
  "w-fit rounded-sm outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

/**
 * The frame every auth page sits in. On wide screens a Forest panel says
 * what Rocca is, beside the form on paper; on a phone it's the form alone,
 * under the logo, so the keyboard has room.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div {...productionTheme} className="flex min-h-full flex-1 bg-background">
      <div className="hidden w-[44%] max-w-2xl flex-col justify-between gap-12 bg-forest p-10 text-forest-foreground lg:flex xl:p-14">
        <Link href={routes.home} className={homeLink}>
          <BrandLogo markClassName="text-lichen" />
        </Link>
        <div className="grid gap-6">
          <p className="max-w-[14ch] animate-rise font-display text-statement text-balance">
            {siteConfig.title}
          </p>
          <p className="max-w-md text-base text-pretty text-forest-muted">
            {siteConfig.description}
          </p>
        </div>
        <GhostStrata inverse />
      </div>
      <main className="flex flex-1 flex-col px-4 py-6 sm:px-10 sm:py-8">
        <Link href={routes.home} className={`${homeLink} lg:hidden`}>
          <BrandLogo className="text-2xl" markClassName="size-6" />
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          {children}
        </div>
      </main>
    </div>
  )
}
