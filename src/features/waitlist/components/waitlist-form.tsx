"use client"

import { CircleCheckIcon, Loader2Icon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useActionState, useEffect, useId, useRef } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { joinWaitlist } from "../actions"
import { WAITLIST_FIELDS } from "../constants"
import { EMAIL_MAX_LENGTH } from "../schema"
import { initialWaitlistState } from "../types"

/**
 * Visual variants only; behavior is identical.
 * - `split`: input and button side by side (stacked on mobile).
 * - `pill`: input and button inside one rounded capsule.
 * - `ruled`: input and button in one squared field, the landing's look.
 */
export type WaitlistFormVariant = "split" | "pill" | "ruled"

/** `inverse` sets the form on Forest (the landing's closing band). */
export type WaitlistFormTone = "default" | "inverse"

type WaitlistFormProps = {
  className?: string
  submitLabel?: string
  variant?: WaitlistFormVariant
  tone?: WaitlistFormTone
  /**
   * Internal path to open after a successful signup (e.g. the dashboard
   * preview). Receives `?welcome=new` or `?welcome=back` so the destination
   * can greet the visitor. Without it, the form shows its success state and
   * a toast instead.
   */
  successHref?: string
}

/** Builds the post-signup URL; `back` means the email was already on the list. */
export function buildSuccessUrl(href: string, alreadyJoined: boolean) {
  return `${href}?welcome=${alreadyJoined ? "back" : "new"}`
}

const styles = {
  split: {
    form: "",
    success: "rounded-xl",
    group: "flex flex-col gap-2 sm:flex-row",
    input: "h-11 bg-background/60 px-3.5 text-base md:text-base",
    button: "h-11 px-5",
    error: "",
    placeholder: "you@example.com",
  },
  /*
   * The form is a size container. When it has room (>= 18rem) input and
   * button share one capsule; when it is narrower (very small phones, padded
   * panels) they stack at full width instead of clipping the input.
   */
  pill: {
    form: "@container/waitlist",
    success: "rounded-2xl",
    group:
      "flex flex-col gap-2 @2xs/waitlist:flex-row @2xs/waitlist:items-center @2xs/waitlist:gap-1 @2xs/waitlist:rounded-full @2xs/waitlist:border @2xs/waitlist:border-input @2xs/waitlist:bg-card @2xs/waitlist:p-1 @2xs/waitlist:shadow-sm @2xs/waitlist:transition-shadow @2xs/waitlist:focus-within:border-ring @2xs/waitlist:focus-within:ring-3 @2xs/waitlist:focus-within:ring-ring/30 @2xs/waitlist:has-[[aria-invalid=true]]:border-destructive @2xs/waitlist:has-[[aria-invalid=true]]:ring-destructive/20",
    input:
      "h-11 rounded-full bg-card px-4 text-base shadow-sm md:text-base dark:bg-transparent @2xs/waitlist:h-10 @2xs/waitlist:min-w-0 @2xs/waitlist:flex-1 @2xs/waitlist:border-0 @2xs/waitlist:bg-transparent @2xs/waitlist:shadow-none @2xs/waitlist:focus-visible:ring-0 @2xs/waitlist:aria-invalid:ring-0",
    button:
      "h-11 w-full rounded-full px-5 @2xs/waitlist:h-10 @2xs/waitlist:w-auto @2xs/waitlist:shrink-0",
    error: "px-4",
    // Shorter: the capsule leaves less room for the input on small screens.
    placeholder: "Your email",
  },
  /* Same container rule as `pill`, with the identity's 6px corners. */
  ruled: {
    form: "@container/waitlist",
    success: "rounded-lg",
    group:
      "flex flex-col gap-2 @2xs/waitlist:flex-row @2xs/waitlist:items-center @2xs/waitlist:gap-1 @2xs/waitlist:rounded-lg @2xs/waitlist:border @2xs/waitlist:border-input @2xs/waitlist:bg-card @2xs/waitlist:p-1 @2xs/waitlist:transition-colors @2xs/waitlist:focus-within:border-ring @2xs/waitlist:focus-within:ring-3 @2xs/waitlist:focus-within:ring-ring/30 @2xs/waitlist:has-[[aria-invalid=true]]:border-destructive",
    input:
      "h-12 bg-card px-3.5 text-base md:text-base @2xs/waitlist:h-11 @2xs/waitlist:min-w-0 @2xs/waitlist:flex-1 @2xs/waitlist:border-0 @2xs/waitlist:bg-transparent @2xs/waitlist:focus-visible:ring-0 @2xs/waitlist:aria-invalid:ring-0",
    button:
      "h-12 w-full px-5 @2xs/waitlist:h-11 @2xs/waitlist:w-auto @2xs/waitlist:shrink-0",
    error: "",
    placeholder: "Your email",
  },
} satisfies Record<WaitlistFormVariant, Record<string, string>>

/** Color overrides for Forest; layout comes from the variant. */
const inverse = {
  success: "border-lichen/40 bg-lichen/10 text-forest-foreground",
  group:
    "@2xs/waitlist:border-forest-foreground/30 @2xs/waitlist:bg-forest-foreground/[0.06] @2xs/waitlist:focus-within:border-lichen @2xs/waitlist:focus-within:ring-lichen/30",
  input:
    "border-forest-foreground/30 bg-forest-foreground/[0.06] text-forest-foreground placeholder:text-forest-muted @2xs/waitlist:bg-transparent",
  button: "bg-lichen text-forest hover:bg-lichen/90",
  error: "text-lichen",
} as const

export function WaitlistForm({
  className,
  submitLabel = "Join the waitlist",
  variant = "split",
  tone = "default",
  successHref,
}: WaitlistFormProps) {
  const base = styles[variant]
  const style =
    tone === "inverse"
      ? {
          ...base,
          success: cn(base.success, inverse.success),
          group: cn(base.group, inverse.group),
          input: cn(base.input, inverse.input),
          button: cn(base.button, inverse.button),
          error: cn(base.error, inverse.error),
        }
      : base
  const router = useRouter()
  const [state, formAction, pending] = useActionState(
    joinWaitlist,
    initialWaitlistState,
  )
  const id = useId()
  const emailId = `${id}-email`
  const errorId = `${id}-error`
  const sourceRef = useRef<HTMLInputElement>(null)

  // Warm up the destination so the post-signup navigation feels instant.
  useEffect(() => {
    if (successHref) router.prefetch(successHref)
  }, [router, successHref])

  // Attribution: copy ?utm_source= into the hidden field. Reading it on the
  // client keeps the page fully static (no searchParams on the server).
  useEffect(() => {
    const source = new URLSearchParams(window.location.search).get("utm_source")
    if (source && sourceRef.current) sourceRef.current.value = source
  }, [])

  useEffect(() => {
    if (state.status !== "success") return
    if (successHref) {
      // The destination greets the visitor, so no toast here.
      router.push(buildSuccessUrl(successHref, state.alreadyJoined))
    } else if (!state.alreadyJoined) {
      toast.success("You're on the list.")
    }
  }, [state, successHref, router])

  if (state.status === "success") {
    return (
      <div
        role="status"
        className={cn(
          "flex w-full max-w-md items-start gap-3 border border-brand/30 bg-brand/10 p-4 text-left",
          style.success,
          className,
        )}
      >
        <CircleCheckIcon
          className={cn(
            "mt-0.5 size-5 shrink-0",
            tone === "inverse" ? "text-lichen" : "text-brand",
          )}
          aria-hidden
        />
        <div className="space-y-1">
          <p className="font-medium">
            {state.alreadyJoined
              ? "You're already on the list."
              : "You're on the list."}
          </p>
          <p
            className={cn(
              "text-sm",
              tone === "inverse"
                ? "text-forest-muted"
                : "text-muted-foreground",
            )}
          >
            {successHref
              ? "Opening your dashboard preview…"
              : "We'll email you as soon as your invite is ready."}
          </p>
        </div>
      </div>
    )
  }

  const error = state.status === "error" ? state.message : undefined

  return (
    <form
      action={formAction}
      className={cn("relative w-full max-w-md", style.form, className)}
    >
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor={emailId} className="sr-only">
          Email address
        </FieldLabel>
        <div className={style.group}>
          <Input
            id={emailId}
            name={WAITLIST_FIELDS.email}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={style.placeholder}
            required
            maxLength={EMAIL_MAX_LENGTH}
            defaultValue={
              state.status === "error" ? state.values.email : undefined
            }
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={style.input}
          />
          <Button
            type="submit"
            size="lg"
            disabled={pending}
            className={style.button}
          >
            {pending && <Loader2Icon className="animate-spin" aria-hidden />}
            {pending ? "Joining…" : submitLabel}
          </Button>
        </div>
        <FieldError id={errorId} className={style.error}>
          {error}
        </FieldError>
      </Field>

      <input ref={sourceRef} type="hidden" name={WAITLIST_FIELDS.source} />

      {/* Honeypot: off-screen and skipped by keyboard and screen readers. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label>
          Company
          <input
            type="text"
            name={WAITLIST_FIELDS.honeypot}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>
    </form>
  )
}
