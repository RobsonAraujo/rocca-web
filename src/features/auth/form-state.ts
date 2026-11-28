import type { z } from "zod"

import { authErrorMessages, GENERIC_AUTH_ERROR } from "./content"
import type {
  AuthErrorKey,
  AuthField,
  AuthFormState,
  AuthFormValues,
} from "./types"

/**
 * Builds and reads `AuthFormState`. Pure, so the actions (server) and the
 * forms (client) share one definition of what an error looks like.
 */

const FIELDS: readonly AuthField[] = [
  "fullName",
  "email",
  "password",
  "confirmPassword",
]

/** Errors that belong next to one input rather than above the form. */
const FIELD_FOR_ERROR: Partial<Record<AuthErrorKey, AuthField>> = {
  weak_password: "password",
  same_password: "password",
}

export function readText(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

export function invalidInputState(
  error: z.ZodError,
  values: AuthFormValues,
): AuthFormState {
  const issue = error.issues[0]
  return {
    status: "error",
    message: issue?.message ?? GENERIC_AUTH_ERROR,
    field: FIELDS.find((field) => field === issue?.path[0]),
    values,
  }
}

export function failedState(
  error: AuthErrorKey,
  values: AuthFormValues,
): AuthFormState {
  return {
    status: "error",
    message: authErrorMessages[error],
    field: FIELD_FOR_ERROR[error],
    values,
  }
}

export function unexpectedErrorState(values: AuthFormValues): AuthFormState {
  return { status: "error", message: GENERIC_AUTH_ERROR, values }
}

export function getFieldError(state: AuthFormState, field: AuthField) {
  return state.status === "error" && state.field === field
    ? state.message
    : undefined
}

/** An error about the whole form (wrong credentials, outage), if any. */
export function getFormError(state: AuthFormState) {
  return state.status === "error" && !state.field ? state.message : undefined
}

export function getValue(state: AuthFormState, field: keyof AuthFormValues) {
  return state.status === "error" ? state.values[field] : undefined
}

export function isAuthErrorKey(value: unknown): value is AuthErrorKey {
  return typeof value === "string" && Object.hasOwn(authErrorMessages, value)
}
