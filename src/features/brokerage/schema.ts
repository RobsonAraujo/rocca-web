import { z } from "zod"

/** Absent form fields arrive as null, and empty ones as "": both mean "not given". */
const optionalField = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (value === null || value === "" ? undefined : value),
    schema.optional(),
  )

/** The connect form. Nothing here is trusted: the server re-checks consent and ownership. */
export const startConnectionSchema = z.object({
  // A ticked checkbox submits "on".
  agree: optionalField(z.literal("on")),
  // The disabled connection to repair; it must belong to the user (checked in the service).
  reconnect: optionalField(z.uuid()),
})

/** The disconnect form: the connection must belong to the user (checked in the service). */
export const disconnectSchema = z.object({ connectionId: z.uuid() })

/** What SnapTrade's portal puts in the query string when it sends the user back. */
export const portalReturnSchema = z.object({
  status: z.enum(["SUCCESS", "ERROR", "ABANDONED"]),
  // SnapTrade's numeric error code, kept only to log it. Anything else is dropped.
  error_code: optionalField(z.string().regex(/^\d{1,5}$/)).catch(undefined),
})
