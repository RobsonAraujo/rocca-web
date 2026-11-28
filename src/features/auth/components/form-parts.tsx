"use client"

import { CircleAlertIcon, CircleCheckIcon, Loader2Icon } from "lucide-react"
import { useId } from "react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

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

/** A message about the whole form: an error, or a success notice. */
export function FormMessage({
  tone,
  children,
}: {
  tone: "error" | "success"
  children?: React.ReactNode
}) {
  if (!children) return null
  const isError = tone === "error"
  return (
    <Alert
      variant={isError ? "destructive" : "default"}
      // Errors interrupt; a success notice is announced politely.
      role={isError ? "alert" : "status"}
    >
      {isError ? (
        <CircleAlertIcon aria-hidden />
      ) : (
        <CircleCheckIcon aria-hidden />
      )}
      <AlertDescription className={cn(!isError && "text-foreground")}>
        {children}
      </AlertDescription>
    </Alert>
  )
}

export function SubmitButton({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean
  label: string
  pendingLabel: string
}) {
  return (
    <Button
      type="submit"
      disabled={pending}
      className="h-11 w-full rounded-xl text-sm"
    >
      {pending && <Loader2Icon className="animate-spin" aria-hidden />}
      {pending ? pendingLabel : label}
    </Button>
  )
}
