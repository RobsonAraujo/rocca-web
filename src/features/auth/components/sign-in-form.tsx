"use client"

import Link from "next/link"
import { useActionState } from "react"

import { FormMessage, SubmitButton } from "@/components/product/form-feedback"
import { routes } from "@/config/routes"
import { EMAIL_MAX_LENGTH } from "@/lib/validation/email"

import { signInAction } from "../actions"
import { AUTH_FIELDS } from "../constants"
import { authErrorMessages, authContent as copy } from "../content"
import { getFieldError, getFormError, getValue } from "../form-state"
import { useAuthSearchParams } from "../hooks/use-auth-search-params"
import { PASSWORD_MAX_LENGTH } from "../schema"
import { initialAuthFormState } from "../types"

import { CaptchaField } from "./captcha-field"
import { AuthDivider, AuthField } from "./form-parts"
import { GoogleButton } from "./google-button"

export function SignInForm({ captchaSiteKey }: { captchaSiteKey?: string }) {
  const { next, error: linkError } = useAuthSearchParams()
  const [state, action, pending] = useActionState(
    signInAction,
    initialAuthFormState,
  )
  // An error from the last attempt wins over one carried in the URL (an
  // expired link, a failed Google sign-in).
  const formError =
    state.status === "error"
      ? getFormError(state)
      : linkError && authErrorMessages[linkError]

  return (
    <div className="space-y-5">
      <GoogleButton next={next} />
      <AuthDivider />

      <form action={action} className="space-y-4">
        <FormMessage tone="error">{formError}</FormMessage>
        <input type="hidden" name={AUTH_FIELDS.next} value={next} />
        <AuthField
          name={AUTH_FIELDS.email}
          label={copy.fields.email}
          type="email"
          autoComplete="email"
          maxLength={EMAIL_MAX_LENGTH}
          defaultValue={getValue(state, "email")}
          error={getFieldError(state, "email")}
        />
        <AuthField
          name={AUTH_FIELDS.password}
          label={copy.fields.password}
          type="password"
          autoComplete="current-password"
          maxLength={PASSWORD_MAX_LENGTH}
          error={getFieldError(state, "password")}
          labelAside={
            <Link
              href={routes.forgotPassword}
              className="relative rounded-sm text-sm text-muted-foreground underline-offset-4 transition-colors duration-300 ease-out-quint outline-none after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              {copy.signIn.forgotPassword}
            </Link>
          }
        />
        <CaptchaField
          siteKey={captchaSiteKey}
          action="sign-in"
          resetSignal={state}
        />
        <SubmitButton
          pending={pending}
          label={copy.signIn.submit}
          pendingLabel={copy.signIn.pending}
        />
      </form>
    </div>
  )
}
