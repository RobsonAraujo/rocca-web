"use client"

import { useActionState, useId } from "react"

import { FormMessage, SubmitButton } from "@/components/product/form-feedback"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"

import { startBrokerageConnectionAction } from "../actions"
import { CONNECT_FIELDS } from "../constants"
import { brokerageContent } from "../content"
import { initialConnectFormState } from "../types"

const copy = brokerageContent.connect

/**
 * SnapTrade's terms ask for a checkbox that starts unticked and a separate
 * "Agree and Continue" button. The server records the acceptance and refuses
 * to continue without one, whatever this form sends.
 */
export function ConnectForm({
  hasAcceptedTerms,
  termsUrl,
}: {
  hasAcceptedTerms: boolean
  termsUrl: string
}) {
  const [state, action, pending] = useActionState(
    startBrokerageConnectionAction,
    initialConnectFormState,
  )
  const checkboxId = useId()

  return (
    <form action={action} className="space-y-5">
      <FormMessage tone="error">
        {state.status === "error" ? state.message : undefined}
      </FormMessage>

      {!hasAcceptedTerms && (
        <Field orientation="horizontal" className="items-start">
          <Checkbox
            id={checkboxId}
            name={CONNECT_FIELDS.agree}
            required
            className="mt-0.5 size-5"
          />
          <FieldLabel htmlFor={checkboxId} className="leading-snug font-normal">
            <span>
              {copy.agree.before}
              <a
                href={termsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline underline-offset-4"
              >
                {copy.agree.link}
                <span className="sr-only"> {copy.opensInNewTab}</span>
              </a>
              {copy.agree.after}
            </span>
          </FieldLabel>
        </Field>
      )}

      <SubmitButton
        pending={pending}
        label={hasAcceptedTerms ? copy.submitAgain : copy.submitFirstTime}
        pendingLabel={copy.pending}
      />
    </form>
  )
}
