"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Fragment } from "react"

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

/** One cell of the phone tab bar, link or button. Lit while current or open. */
const tab = cn(
  "flex min-h-14 w-full press flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium text-muted-foreground transition aria-expanded:text-primary aria-[current=page]:text-primary [&_svg]:size-6 [&_svg]:stroke-[1.75]",
  focus,
)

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
 * A tab bar cell that does something instead of going somewhere (opening
 * a chat, say), drawn like the links beside it. Pass it to AppTabBar's
 * `action`; it takes a trigger's props through `render`.
 */
export function AppTabButton({
  icon,
  label,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & {
  icon: React.ReactNode
  label: string
}) {
  return (
    <button type="button" className={cn(tab, className)} {...props}>
      <span aria-hidden className="contents">
        {icon}
      </span>
      {label}
    </button>
  )
}

/**
 * The phone tab bar, like a native app: fixed to the bottom over a blurred
 * backdrop, clear of the home indicator, every target at least 56px tall.
 * The current tab takes the brand tint. `action` (an AppTabButton) sits in
 * the middle, between the links.
 */
export function AppTabBar({
  items,
  label,
  action,
  className,
}: {
  items: readonly NavItem[]
  label: string
  action?: React.ReactNode
  className?: string
}) {
  const current = useActiveHref(items)
  const middle = Math.ceil(items.length / 2)
  const cells = items.length + (action ? 1 : 0)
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
          gridTemplateColumns: `repeat(${cells}, minmax(0, 1fr))`,
        }}
      >
        {items.map((item, index) => (
          <Fragment key={item.href}>
            {action && index === middle && <li>{action}</li>}
            <li>
              <Link
                href={item.href}
                aria-current={item.href === current ? "page" : undefined}
                className={tab}
              >
                <span aria-hidden className="contents">
                  {item.icon}
                </span>
                {item.label}
              </Link>
            </li>
          </Fragment>
        ))}
        {action && middle >= items.length && <li>{action}</li>}
      </ul>
    </nav>
  )
}
