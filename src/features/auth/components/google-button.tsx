"use client"

import { Loader2Icon } from "lucide-react"
import Image from "next/image"
import { useActionState } from "react"

import { FormMessage } from "@/components/product/form-feedback"
import { Button } from "@/components/ui/button"

import { googleSignInAction } from "../actions"
import { AUTH_FIELDS } from "../constants"
import { authContent as copy } from "../content"
import { getFormError } from "../form-state"
import { initialAuthFormState } from "../types"

/** Starts "Sign in with Google". The server builds the URL and redirects. */
export function GoogleButton({ next }: { next: string }) {
  const [state, action, pending] = useActionState(
    googleSignInAction,
    initialAuthFormState,
  )

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name={AUTH_FIELDS.next} value={next} />
      <Button
        type="submit"
        variant="outline"
        disabled={pending}
        className="h-12 w-full press rounded-full bg-card text-sm font-semibold"
      >
        {pending ? (
          <Loader2Icon className="animate-spin" aria-hidden />
        ) : (
          <Image src="/brand/google-g.svg" alt="" width={18} height={18} />
        )}
        {pending ? copy.google.pending : copy.google.label}
      </Button>
      <FormMessage tone="error">{getFormError(state)}</FormMessage>
    </form>
  )
}
