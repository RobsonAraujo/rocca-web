"use client"

import { ArrowUpIcon, GraduationCapIcon, MicIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { dashboardContent } from "../content"
import { MAX_QUESTION_LENGTH } from "../schema"

const copy = dashboardContent.guide

/** A ghost button on Forest that stays out of the way until hovered. */
export const quiet =
  "rounded-full text-forest-muted hover:bg-forest-foreground/10 hover:text-forest-foreground disabled:opacity-100"

/**
 * Where questions are typed: a field and its toolbar on Forest. Enter
 * sends, Shift+Enter adds a line. "Explain simply" is a toggle for plainer
 * answers; attaching and voice aren't built yet and say so by their state.
 */
export function GuideComposer({
  inputRef,
  value,
  onChange,
  onSubmit,
  disabled,
  busy,
  simple,
  onSimpleChange,
}: {
  /** The textarea, for focusing it from outside (the dialog, on open). */
  inputRef?: React.Ref<HTMLTextAreaElement>
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  /** AI off or unavailable: nothing can be typed. */
  disabled: boolean
  /** An answer is on its way: typing is fine, sending waits. */
  busy: boolean
  simple: boolean
  onSimpleChange: (simple: boolean) => void
}) {
  const canSend = !disabled && !busy && value.trim().length > 0

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (canSend) onSubmit()
      }}
      className="rounded-2xl bg-forest-raised p-1.5 ring-1 ring-forest-foreground/10 has-focus-visible:ring-lichen/60"
    >
      <label htmlFor="rocca-guide-input" className="sr-only">
        {copy.inputLabel}
      </label>
      <textarea
        ref={inputRef}
        id="rocca-guide-input"
        rows={2}
        value={value}
        maxLength={MAX_QUESTION_LENGTH}
        disabled={disabled}
        placeholder={disabled ? copy.placeholderOff : copy.placeholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault()
            if (canSend) onSubmit()
          }
        }}
        className="field-sizing-content max-h-40 min-h-16 w-full resize-none bg-transparent px-2.5 py-2 text-base leading-relaxed text-forest-foreground outline-none placeholder:text-forest-muted disabled:cursor-not-allowed"
      />
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled
            aria-label={`${copy.attach} (${copy.soon})`}
            className={quiet}
          >
            <PlusIcon aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            aria-pressed={simple}
            onClick={() => onSimpleChange(!simple)}
            className={cn(
              "px-2",
              quiet,
              simple && "bg-forest-foreground/10 text-lichen hover:text-lichen",
            )}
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
            aria-label={`${copy.voice} (${copy.soon})`}
            className={quiet}
          >
            <MicIcon aria-hidden />
          </Button>
          <Button
            type="submit"
            size="icon-sm"
            disabled={!canSend}
            aria-label={copy.send}
            className="rounded-full bg-lichen text-forest hover:bg-lichen/90 disabled:opacity-60"
          >
            <ArrowUpIcon aria-hidden />
          </Button>
        </div>
      </div>
    </form>
  )
}
