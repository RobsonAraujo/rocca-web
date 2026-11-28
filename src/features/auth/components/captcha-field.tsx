"use client"

import { useEffect, useRef } from "react"

import { loadTurnstile } from "../captcha/turnstile"
import { AUTH_FIELDS } from "../constants"

type CaptchaFieldProps = {
  /** Turnstile site key. Without one (local dev, previews) nothing renders. */
  siteKey?: string
  /** Names the form in Cloudflare's analytics, e.g. "sign-in". */
  action: string
  /**
   * Changes after every submission (pass the form state). Tokens work once,
   * so the widget is reset to get a fresh one for the next try.
   */
  resetSignal: unknown
}

/**
 * The CAPTCHA inside an auth form. Turnstile adds a hidden
 * `cf-turnstile-response` input to the form; the action passes it to
 * Supabase Auth, which verifies it. If the script can't load (blocked or
 * offline), the form still submits and Supabase answers "captcha_failed".
 */
export function CaptchaField({
  siteKey,
  action,
  resetSignal,
}: CaptchaFieldProps) {
  const container = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!siteKey) return
    let active = true

    loadTurnstile()
      .then((turnstile) => {
        if (!active || !container.current) return
        widgetId.current = turnstile.render(container.current, {
          sitekey: siteKey,
          action,
          theme: "light",
          size: "flexible",
          appearance: "interaction-only",
          "response-field-name": AUTH_FIELDS.captcha,
        })
      })
      // Nothing to do: the server explains a missing token when the form is sent.
      .catch(() => undefined)

    return () => {
      active = false
      if (widgetId.current) window.turnstile?.remove(widgetId.current)
      widgetId.current = undefined
    }
  }, [siteKey, action])

  useEffect(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current)
  }, [resetSignal])

  if (!siteKey) return null
  return <div ref={container} />
}
