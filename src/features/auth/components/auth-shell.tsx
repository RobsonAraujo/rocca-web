import Link from "next/link"

import { BrandLogo } from "@/components/layout/logo"
import { productionTheme } from "@/components/layout/theme"
import { GhostBar } from "@/components/product/segmented-bar"
import { routes } from "@/config/routes"
import { siteConfig } from "@/config/site"

const homeLink =
  "w-fit rounded-lg outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

/**
 * The frame every auth page sits in. On wide screens the form sits beside
 * a rounded Night panel that says what Rocca is; on a phone it's the form
 * alone, full screen like a native app, under the logo, so the keyboard
 * has room.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      {...productionTheme}
      className="flex min-h-full flex-1 bg-background lg:p-3"
    >
      <main className="flex flex-1 flex-col px-5 py-6 sm:px-10 sm:py-8">
        <Link href={routes.home} className={`${homeLink} lg:hidden`}>
          <BrandLogo />
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          {children}
        </div>
      </main>
      <div className="hidden w-[46%] max-w-2xl flex-col justify-between gap-12 rounded-3xl bg-night p-10 text-night-foreground lg:flex xl:p-12">
        <Link href={routes.home} className={homeLink}>
          <BrandLogo markClassName="text-lichen" />
        </Link>
        <div className="grid gap-5">
          <p className="max-w-[15ch] animate-rise text-statement text-balance">
            {siteConfig.title}
          </p>
          <p className="max-w-md text-base text-pretty text-night-muted">
            {siteConfig.description}
          </p>
        </div>
        {/* The shape of the dashboard to come: decoration, no data. */}
        <div aria-hidden className="grid gap-4 rounded-2xl bg-night-raised p-6">
          <span className="h-3 w-20 rounded-full bg-night-foreground/15" />
          <span className="h-9 w-52 rounded-full bg-night-foreground/25" />
          <GhostBar inverse className="mt-2 h-3" />
        </div>
      </div>
    </div>
  )
}
