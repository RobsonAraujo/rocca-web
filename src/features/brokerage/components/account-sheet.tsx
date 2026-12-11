"use client"

import { SideSheet } from "@/components/product/side-sheet"
import { DrawerTrigger } from "@/components/ui/drawer"

import { brokerageContent } from "../content"

/** The account row and the detail it opens (see SideSheet). */
export function AccountSheet({
  eyebrow,
  title,
  trigger,
  children,
}: {
  eyebrow: string
  title: string
  /** What the row shows; the whole row is the button. */
  trigger: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <SideSheet
      eyebrow={eyebrow}
      title={title}
      closeLabel={brokerageContent.portfolio.account.close}
      trigger={
        <DrawerTrigger className="group flex min-h-16 w-full items-center gap-4 px-2 py-3 text-left transition-colors outline-none hover:bg-muted/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:bg-muted aria-expanded:bg-muted">
          {trigger}
        </DrawerTrigger>
      }
    >
      {children}
    </SideSheet>
  )
}
