"use client"

import { MessageCircleIcon } from "lucide-react"

import { AppTabButton } from "@/components/layout/app-nav"
import { BrandMark } from "@/components/layout/logo"
import { Button } from "@/components/ui/button"
import { DialogTrigger } from "@/components/ui/dialog"

import { dashboardContent } from "../content"

import { useGuide } from "./guide-provider"

const copy = dashboardContent.guide

/**
 * Ask Rocca's button on tablets and up: a Forest pill in the corner of
 * every page. Phones get the "Ask" tab instead, so nothing floats over
 * their sticky actions.
 */
export function GuideFab() {
  const { handle } = useGuide()
  return (
    <DialogTrigger
      handle={handle}
      render={
        <Button className="fixed right-6 bottom-6 z-40 h-12 gap-2.5 rounded-full bg-forest px-5 text-sm text-forest-foreground shadow-lg ring-1 ring-forest-foreground/10 hover:bg-forest/90 max-sm:hidden" />
      }
    >
      <BrandMark className="size-5 text-lichen" />
      {copy.title}
    </DialogTrigger>
  )
}

/** The "Ask" item in the middle of the phone tab bar. */
export function GuideTab() {
  const { handle } = useGuide()
  return (
    <DialogTrigger
      handle={handle}
      render={
        <AppTabButton
          icon={<MessageCircleIcon />}
          label={copy.tab}
          aria-label={copy.open}
        />
      }
    />
  )
}
