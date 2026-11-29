"use client"

import { ChevronDownIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"

import { accountContent as copy } from "../content"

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
  /** Menu items, e.g. sign out. Composed by the route layout. */
  children?: React.ReactNode
}

/**
 * Who is signed in, and what they can do with their account, behind one
 * button: avatar (and name, from tablets up) that opens a small menu.
 */
export function AccountMenu({ label, children }: AccountMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-10 gap-2 rounded-full pr-1 pl-1 sm:pr-3"
          />
        }
      >
        <Avatar aria-hidden>
          <AvatarFallback className="bg-brand-50 text-xs font-semibold text-brand">
            {getInitials(label)}
          </AvatarFallback>
        </Avatar>
        {/* Hidden on phones to save room, but still the button's name. */}
        <span className="sr-only text-sm font-medium sm:not-sr-only sm:max-w-44 sm:truncate">
          {label}
        </span>
        <ChevronDownIcon
          aria-hidden
          className="hidden size-4 text-muted-foreground sm:block"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-64 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="grid gap-0.5 px-2 py-1.5">
            <span>{copy.signedInAs}</span>
            <span className="truncate text-sm font-medium text-foreground">
              {label}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function AccountMenuSkeleton() {
  return (
    <div className="flex items-center gap-2 px-1" aria-hidden>
      <Skeleton className="size-8 rounded-full" />
      <Skeleton className="hidden h-4 w-24 sm:block" />
    </div>
  )
}
