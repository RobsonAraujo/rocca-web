import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"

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
      {/* Decorative: the label next to it says who is signed in. */}
      <Avatar aria-hidden>
        <AvatarFallback className="bg-brand/10 text-xs font-semibold text-brand">
          {getInitials(label)}
        </AvatarFallback>
      </Avatar>
      {/* Hidden on phones to save room, but still read by screen readers. */}
      <span className="sr-only text-sm font-medium sm:not-sr-only sm:max-w-48 sm:truncate">
        {label}
      </span>
      {children}
    </div>
  )
}

export function AccountMenuSkeleton() {
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <Skeleton className="size-8 rounded-full" />
      <Skeleton className="hidden h-4 w-24 sm:block" />
    </div>
  )
}
