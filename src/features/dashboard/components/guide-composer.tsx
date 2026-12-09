import { ArrowUpIcon, GraduationCapIcon, MicIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { dashboardContent } from "../content"

const copy = dashboardContent.guide

const quiet =
  "text-forest-foreground/70 hover:bg-forest-foreground/10 hover:text-forest-foreground disabled:opacity-100"

/**
 * Where questions will be typed: a field and its toolbar on Forest. Nothing
 * is wired yet, so every control is disabled and says so by its state.
 */
export function GuideComposer() {
  return (
    <div
      aria-disabled="true"
      className="rounded-lg border border-forest-foreground/20 bg-forest-foreground/[0.04] p-1.5"
    >
      <label htmlFor="rocca-guide-input" className="sr-only">
        {copy.inputLabel}
      </label>
      <textarea
        id="rocca-guide-input"
        rows={2}
        disabled
        placeholder={copy.placeholder}
        className="field-sizing-content max-h-40 min-h-16 w-full resize-none bg-transparent px-2.5 py-2 text-base leading-relaxed text-forest-foreground outline-none placeholder:text-forest-foreground/70 disabled:cursor-not-allowed"
      />
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled
            aria-label={copy.attach}
            className={quiet}
          >
            <PlusIcon aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled
            className={`px-2 ${quiet}`}
          >
            <GraduationCapIcon aria-hidden />
            {copy.explainSimply}
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled
            aria-label={copy.voice}
            className={quiet}
          >
            <MicIcon aria-hidden />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            disabled
            aria-label={copy.send}
            className="bg-lichen text-forest disabled:opacity-60"
          >
            <ArrowUpIcon aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  )
}
