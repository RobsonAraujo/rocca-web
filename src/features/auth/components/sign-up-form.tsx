"use client"

import { useActionState } from "react"

import { FieldSeparator } from "@/components/ui/field"
import { EMAIL_MAX_LENGTH } from "@/lib/validation/email"

import { signUpAction } from "../actions"
import { AUTH_FIELDS } from "../constants"
import { authContent as copy } from "../content"
import { getFieldError, getFormError, getValue } from "../form-state"
import { useAuthSearchParams } from "../hooks/use-auth-search-params"
import {
  FULL_NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../schema"
import { initialAuthFormState } from "../types"

import { CaptchaField } from "./captcha-field"
import { AuthField, FormMessage, SubmitButton } from "./form-parts"
import { GoogleButton } from "./google-button"

export function SignUpForm({ captchaSiteKey }: { captchaSiteKey?: string }) {
  const { next } = useAuthSearchParams()
  const [state, action, pending] = useActionState(
    signUpAction,
    initialAuthFormState,
  )

  if (state.status === "success") {
    return <FormMessage tone="success">{state.message}</FormMessage>
  }

  return (
    <div className="space-y-5">
      <GoogleButton next={next} />
      <FieldSeparator>{copy.divider}</FieldSeparator>

      <form action={action} className="space-y-4">
        <FormMessage tone="error">{getFormError(state)}</FormMessage>
        <AuthField
          name={AUTH_FIELDS.fullName}
          label={copy.fields.fullName}
          type="text"
          autoComplete="name"
          maxLength={FULL_NAME_MAX_LENGTH}
          defaultValue={getValue(state, "fullName")}
          error={getFieldError(state, "fullName")}
        />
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
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          description={copy.fields.passwordHint}
          error={getFieldError(state, "password")}
        />
        <CaptchaField
          siteKey={captchaSiteKey}
          action="sign-up"
          resetSignal={state}
        />
        <SubmitButton
          pending={pending}
          label={copy.signUp.submit}
          pendingLabel={copy.signUp.pending}
        />
      </form>
    </div>
  )
}
