/** Initials for the avatar: "Maya Chen" → "MC", an email → its first letter. */
export function getInitials(label: string) {
  const words = label.split(/[\s@._-]+/).filter(Boolean)
  const initials = words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("")
  return initials || "?"
}

type AccountMenuProps = {
  /** The profile name, or the email when there's no name. */
  label: string
  /** Account actions, e.g. sign out. Composed by the route layout. */
  children?: React.ReactNode
}

export function AccountMenu({ label, children }: AccountMenuProps) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-full bg-brand/10 text-xs font-semibold text-brand"
      >
        {getInitials(label)}
      </span>
      <span className="hidden max-w-48 truncate text-sm font-medium sm:inline">
        {label}
      </span>
      {children}
    </div>
  )
}

export function AccountMenuSkeleton() {
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <span className="size-8 animate-pulse rounded-full bg-muted" />
      <span className="hidden h-4 w-24 animate-pulse rounded bg-muted sm:inline" />
    </div>
  )
}
