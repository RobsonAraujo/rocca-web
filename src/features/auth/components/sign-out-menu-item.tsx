"use client"

import { Loader2Icon, LogOutIcon } from "lucide-react"
import { useTransition } from "react"

import { DropdownMenuItem } from "@/components/ui/dropdown-menu"

import { signOutAction } from "../actions"
import { authContent as copy } from "../content"

/**
 * "Sign out" as an item of the account menu. The menu stays open while the
 * action runs, so the spinner is seen; the server then redirects to sign-in.
 */
export function SignOutMenuItem() {
  const [pending, startTransition] = useTransition()

  return (
    <DropdownMenuItem
      closeOnClick={false}
      disabled={pending}
      className="min-h-10 gap-2 px-2"
      onClick={() => startTransition(() => signOutAction())}
    >
      {pending ? (
        <Loader2Icon className="animate-spin" aria-hidden />
      ) : (
        <LogOutIcon aria-hidden />
      )}
      {pending ? copy.signOut.pending : copy.signOut.label}
    </DropdownMenuItem>
  )
}
