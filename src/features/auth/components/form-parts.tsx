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

import { authContent as copy } from "../content"

/** "or" between Google and the email form, with room above the first label. */
export function AuthDivider() {
  return (
    <FieldSeparator className="my-1 font-mono text-xs uppercase">
      {copy.divider}
    </FieldSeparator>
  )
}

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
        className="h-12 bg-card px-3"
      />
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  )
}
