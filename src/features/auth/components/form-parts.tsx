"use client"

import { useId } from "react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type AuthFieldProps = {
  name: string
  label: string
  type: "text" | "email" | "password"
  autoComplete: string
  maxLength: number
  minLength?: number
  error?: string
  description?: string
  defaultValue?: string
  /** Extra content beside the label, e.g. "Forgot password?". */
  labelAside?: React.ReactNode
}

/** A labelled input with its hint and error wired up for screen readers. */
export function AuthField({
  name,
  label,
  type,
  autoComplete,
  maxLength,
  minLength,
  error,
  description,
  defaultValue,
  labelAside,
}: AuthFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const descriptionId = `${id}-description`
  const describedBy = [description && descriptionId, error && errorId]
    .filter(Boolean)
    .join(" ")

  return (
    <Field data-invalid={error ? true : undefined}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {labelAside}
      </div>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={type === "email" ? "email" : undefined}
        required
        maxLength={maxLength}
        minLength={minLength}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className="h-11 rounded-xl bg-card px-3"
      />
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  )
}

/**
 * The "or" between Google and the email form. Its label sits on the same
 * surface as the form: the page on a phone, the card from tablets up.
 */
export function AuthDivider({ children }: { children: React.ReactNode }) {
  return (
    <FieldSeparator className="my-0 *:data-[slot=field-separator-content]:bg-canvas sm:*:data-[slot=field-separator-content]:bg-card">
      {children}
    </FieldSeparator>
  )
}
