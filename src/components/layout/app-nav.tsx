"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

export type NavItem = {
  href: string
  label: string
  /** A rendered icon (<LayoutGridIcon />), shown in the phone tab bar. */
  icon: React.ReactNode
}

/**
 * The item a path belongs to: the longest href that is the path or one of
 * its parents, so /dashboard/brokerages/connect lights up "Connect" and not
 * "Overview" (/dashboard).
 */
export function activeHref(pathname: string, hrefs: readonly string[]) {
  return hrefs
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0]
}

function useActiveHref(items: readonly NavItem[]) {
  return activeHref(
    usePathname(),
    items.map((item) => item.href),
  )
}

const focus =
  "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

/**
 * Header links on tablets and up, one ruled cell each. The current page is
 * underlined on the header's bottom rule.
 */
export function AppNav({
  items,
  label,
  className,
}: {
  items: readonly NavItem[]
  label: string
  className?: string
}) {
  const current = useActiveHref(items)
  return (
    <nav aria-label={label} className={cn("items-stretch", className)}>
      <ul className="flex items-stretch">
        {items.map((item) => (
          <li key={item.href} className="flex">
            <Link
              href={item.href}
              aria-current={item.href === current ? "page" : undefined}
              className={cn(
                "relative flex items-center px-4 text-sm text-muted-foreground transition-colors duration-300 ease-out-quint hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground",
                "after:absolute after:inset-x-4 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-300 after:ease-out-quint aria-[current=page]:after:scale-x-100",
                focus,
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * The phone tab bar, like a native app: fixed to the bottom over a blurred
 * backdrop, clear of the home indicator, every target at least 56px tall.
 * The current tab takes the brand tint.
 */
export function AppTabBar({
  items,
  label,
  className,
}: {
  items: readonly NavItem[]
  label: string
  className?: string
}) {
  const current = useActiveHref(items)
  return (
    <nav
      aria-label={label}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150",
        className,
      )}
    >
      <ul
        className="grid px-2"
        style={{
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
        }}
      >
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.href === current ? "page" : undefined}
              className={cn(
                "flex min-h-14 press flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium text-muted-foreground transition aria-[current=page]:text-primary [&_svg]:size-6 [&_svg]:stroke-[1.75]",
                focus,
              )}
            >
              <span aria-hidden className="contents">
                {item.icon}
              </span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
