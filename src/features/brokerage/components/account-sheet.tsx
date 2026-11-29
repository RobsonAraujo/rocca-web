"use client"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

import { brokerageContent } from "../content"
import { useMediaQuery } from "../hooks/use-media-query"

/**
 * The account row and the detail it opens. On a phone the detail is a
 * bottom sheet you can swipe down, like a native app; on wider screens it
 * slides in from the right, so the list stays in view.
 */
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
  const wide = useMediaQuery("(min-width: 40rem)")

  return (
    <Drawer swipeDirection={wide ? "right" : "down"} showSwipeHandle={!wide}>
      <DrawerTrigger className="group flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:bg-muted">
        {trigger}
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:28rem]">
        <DrawerHeader className="gap-1 px-5 pt-5 text-left group-data-[swipe-axis=y]/drawer-popup:text-left md:text-left">
          <DrawerDescription className="text-eyebrow uppercase">
            {eyebrow}
          </DrawerDescription>
          <DrawerTitle className="text-section">{title}</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>
        <DrawerFooter className="border-t px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <DrawerClose render={<Button variant="outline" size="lg" />}>
            {brokerageContent.portfolio.account.close}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
