"use client"

import { useActionState } from "react"

import { FormMessage, SubmitButton } from "@/components/product/form-feedback"
import { EMAIL_MAX_LENGTH } from "@/lib/validation/email"

import { forgotPasswordAction } from "../actions"
import { AUTH_FIELDS } from "../constants"
import { authErrorMessages, authContent as copy } from "../content"
import { getFieldError, getFormError, getValue } from "../form-state"
import { useAuthSearchParams } from "../hooks/use-auth-search-params"
import { initialAuthFormState } from "../types"

import { CaptchaField } from "./captcha-field"
import { AuthField } from "./form-parts"

export function ForgotPasswordForm({
  captchaSiteKey,
}: {
  captchaSiteKey?: string
}) {
  const { error: linkError } = useAuthSearchParams()
  const [state, action, pending] = useActionState(
    forgotPasswordAction,
    initialAuthFormState,
  )

  if (state.status === "success") {
    return <FormMessage tone="success">{state.message}</FormMessage>
  }

  // Lands here from an expired reset link, ready to ask for a new one.
  const formError =
    state.status === "error"
      ? getFormError(state)
      : linkError && authErrorMessages[linkError]

  return (
    <form action={action} className="space-y-4">
      <FormMessage tone="error">{formError}</FormMessage>
      <AuthField
        name={AUTH_FIELDS.email}
        label={copy.fields.email}
        type="email"
        autoComplete="email"
        maxLength={EMAIL_MAX_LENGTH}
        defaultValue={getValue(state, "email")}
        error={getFieldError(state, "email")}
      />
      <CaptchaField
        siteKey={captchaSiteKey}
        action="forgot-password"
        resetSignal={state}
      />
      <SubmitButton
        pending={pending}
        label={copy.forgotPassword.submit}
        pendingLabel={copy.forgotPassword.pending}
      />
    </form>
  )
}
