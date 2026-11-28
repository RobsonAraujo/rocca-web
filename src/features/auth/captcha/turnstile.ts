/**
 * Cloudflare Turnstile, loaded on demand in explicit-render mode. Only the
 * auth forms use it, so the script never loads anywhere else.
 * https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
 */

export type TurnstileOptions = {
  sitekey: string
  /** Shows up in Cloudflare's analytics, e.g. "sign-in". */
  action?: string
  theme?: "light" | "dark" | "auto"
  size?: "normal" | "flexible" | "compact"
  /** "interaction-only" stays invisible unless Cloudflare needs a click. */
  appearance?: "always" | "execute" | "interaction-only"
  "response-field-name"?: string
}

export type Turnstile = {
  render(container: HTMLElement, options: TurnstileOptions): string | undefined
  reset(widgetId?: string): void
  remove(widgetId?: string): void
}

declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

export const TURNSTILE_SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

let loading: Promise<Turnstile> | null = null

export function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile)

  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = TURNSTILE_SCRIPT_URL
    script.async = true
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile)
      else reject(new Error("Turnstile loaded without its API"))
    }
    script.onerror = () => {
      // Let a later form try again (e.g. after a network blip).
      loading = null
      script.remove()
      reject(new Error("Turnstile failed to load"))
    }
    document.head.append(script)
  })
  return loading
}
