"use client"

import { ChevronDownIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { useMediaQuery } from "@/hooks/use-media-query"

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
  /** Account actions, e.g. sign out. Composed by the route layout. */
  children?: React.ReactNode
}

const triggerClass =
  "press flex min-h-11 items-center gap-2 rounded-full p-1 text-sm font-medium outline-none transition hover:bg-foreground/5 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring aria-expanded:bg-foreground/5 sm:pr-3"

/**
 * Who is signed in, and the account actions. A popover under the avatar on
 * wide screens; a bottom sheet on phones, like a native app.
 */
export function AccountMenu({ label, children }: AccountMenuProps) {
  const wide = useMediaQuery("(min-width: 40rem)")
  const trigger = (
    <>
      {/* Decorative: the name beside it (or its sr-only copy) names the button. */}
      <Avatar aria-hidden>
        <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
          {getInitials(label)}
        </AvatarFallback>
      </Avatar>
      <span className="sr-only sm:not-sr-only sm:max-w-40 sm:truncate">
        {label}
      </span>
      <ChevronDownIcon
        aria-hidden
        className="hidden size-4 text-muted-foreground sm:block"
      />
    </>
  )

  if (wide) {
    return (
      <Popover>
        <PopoverTrigger className={triggerClass}>{trigger}</PopoverTrigger>
        <PopoverContent align="end" className="w-72 gap-0 rounded-xl p-0">
          <div className="grid gap-1 border-b px-4 py-3.5">
            <PopoverDescription className="text-eyebrow uppercase">
              {copy.signedInAs}
            </PopoverDescription>
            <PopoverTitle className="truncate">{label}</PopoverTitle>
          </div>
          <div className="p-2 [&_button]:w-full [&_button]:justify-start">
            {children}
          </div>
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger className={triggerClass}>{trigger}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="gap-1 px-5 pt-2 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerDescription className="text-eyebrow uppercase">
            {copy.signedInAs}
          </DrawerDescription>
          <DrawerTitle className="truncate text-section">{label}</DrawerTitle>
        </DrawerHeader>
        <div className="px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] [&_button]:h-12 [&_button]:w-full [&_button]:rounded-lg">
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export function AccountMenuSkeleton() {
  return (
    <div className="flex items-center gap-2 p-1" aria-hidden>
      <Skeleton className="size-8 rounded-full" />
      <Skeleton className="hidden h-4 w-24 sm:block" />
    </div>
  )
}
