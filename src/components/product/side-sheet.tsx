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
} from "@/components/ui/drawer"
import { useMediaQuery } from "@/hooks/use-media-query"

/**
 * A detail panel. On a phone it's a bottom sheet you can swipe down, like a
 * native app; on wider screens it slides in from the right, so the page
 * stays in view. Opened by `trigger` (a DrawerTrigger), or controlled with
 * `open` and `onOpenChange`.
 */
export function SideSheet({
  eyebrow,
  title,
  closeLabel,
  trigger,
  open,
  onOpenChange,
  children,
}: {
  eyebrow: string
  title: string
  closeLabel: string
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) {
  const wide = useMediaQuery("(min-width: 40rem)")

  return (
    <Drawer
      swipeDirection={wide ? "right" : "down"}
      showSwipeHandle={!wide}
      {...(open === undefined ? {} : { open })}
      {...(onOpenChange ? { onOpenChange } : {})}
    >
      {trigger}
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:28rem]">
        <DrawerHeader className="gap-1.5 px-5 pt-5 pb-2 text-left group-data-[swipe-axis=y]/drawer-popup:text-left md:text-left">
          <DrawerDescription className="text-sm">{eyebrow}</DrawerDescription>
          <DrawerTitle className="text-section">{title}</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>
        <DrawerFooter className="px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <DrawerClose
            render={<Button variant="secondary" size="lg" className="h-12" />}
          >
            {closeLabel}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
