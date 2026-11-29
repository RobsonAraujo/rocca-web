import Link from "next/link"

import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

import { CurrentYear } from "./current-year"

/**
 * The quiet line at the bottom of the app and auth pages: the year, the
 * brand and the legal pages. The route layout passes the links, so this
 * stays free of feature copy.
 */
export function FooterBar({
  links,
  className,
}: {
  links: readonly { label: string; href: string }[]
  className?: string
}) {
  return (
    <footer
      className={cn(
        "mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-xs text-muted-foreground sm:px-6",
        className,
      )}
    >
      <p>
        © <CurrentYear /> {siteConfig.name}
      </p>
      <nav aria-label="Legal" className="flex gap-x-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-md px-1.5 py-1 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  )
}
