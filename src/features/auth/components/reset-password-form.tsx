"use client"

import { useActionState } from "react"

import { FormMessage, SubmitButton } from "@/components/product/form-feedback"

import { resetPasswordAction } from "../actions"
import { AUTH_FIELDS } from "../constants"
import { authContent as copy } from "../content"
import { getFieldError, getFormError } from "../form-state"
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../schema"
import { initialAuthFormState } from "../types"

import { AuthField } from "./form-parts"

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(
    resetPasswordAction,
    initialAuthFormState,
  )

  return (
    <form action={action} className="space-y-4">
      <FormMessage tone="error">{getFormError(state)}</FormMessage>
      <AuthField
        name={AUTH_FIELDS.password}
        label={copy.fields.newPassword}
        type="password"
        autoComplete="new-password"
        minLength={PASSWORD_MIN_LENGTH}
        maxLength={PASSWORD_MAX_LENGTH}
        description={copy.fields.passwordHint}
        error={getFieldError(state, "password")}
      />
      <AuthField
        name={AUTH_FIELDS.confirmPassword}
        label={copy.fields.confirmPassword}
        type="password"
        autoComplete="new-password"
        maxLength={PASSWORD_MAX_LENGTH}
        error={getFieldError(state, "confirmPassword")}
      />
      <SubmitButton
        pending={pending}
        label={copy.resetPassword.submit}
        pendingLabel={copy.resetPassword.pending}
      />
    </form>
  )
}
