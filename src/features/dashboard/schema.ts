import { z } from "zod"

/** Turns sent per question: the latest ones, so the context stays small. */
export const MAX_TURNS = 10
export const MAX_QUESTION_LENGTH = 2000

const turnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
})

/** What the Ask Rocca chat sends with each question. */
export const askRequestSchema = z.object({
  messages: z
    .array(turnSchema)
    .min(1)
    .max(MAX_TURNS)
    .refine((turns) => turns.at(-1)?.role === "user", {
      message: "The last turn must be the user's question.",
    }),
  style: z.enum(["standard", "simple"]).default("standard"),
})

export type AskRequest = z.infer<typeof askRequestSchema>
