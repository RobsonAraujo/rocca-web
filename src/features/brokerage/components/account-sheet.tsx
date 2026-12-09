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
import { useMediaQuery } from "@/hooks/use-media-query"

import { brokerageContent } from "../content"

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
      <DrawerTrigger className="group flex min-h-16 w-full items-center gap-4 px-2 py-3 text-left transition-colors duration-300 ease-out-quint outline-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid aria-expanded:bg-muted">
        {trigger}
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:28rem]">
        <DrawerHeader className="gap-2 border-b px-5 pt-5 pb-4 text-left group-data-[swipe-axis=y]/drawer-popup:text-left md:text-left">
          <DrawerDescription className="font-mono text-eyebrow uppercase">
            {eyebrow}
          </DrawerDescription>
          <DrawerTitle className="text-section font-normal">
            {title}
          </DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>
        <DrawerFooter className="border-t px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <DrawerClose
            render={<Button variant="outline" size="lg" className="h-12" />}
          >
            {brokerageContent.portfolio.account.close}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
