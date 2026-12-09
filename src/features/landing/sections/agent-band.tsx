import { MessageCircleQuestionIcon } from "lucide-react"

import { BrandMark } from "@/components/layout/logo"
import { Statement } from "@/components/product/statement"
import { agentBand, preview, showcase } from "@/features/landing/content"

import { Container } from "../primitives"

/**
 * The page's dark moment, where Rocca speaks: what people will ask, as
 * tiles, beside a simulated answer in Rocca's voice.
 */
export function AgentBand() {
  return (
    <section aria-labelledby="agent-title" className="px-3">
      <div className="rounded-3xl bg-night py-20 text-night-foreground sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-x-10">
          <div className="grid gap-5 lg:col-span-5">
            <p className="inline-flex h-8 w-fit items-center gap-2 rounded-full bg-night-raised px-3.5 text-sm font-medium text-lichen">
              <BrandMark className="size-4 text-lichen" />
              {agentBand.eyebrow}
            </p>
            <Statement
              as="h2"
              id="agent-title"
              inverse
              text={agentBand.title}
              className="max-w-[16ch] text-statement"
            />
            <p className="max-w-md text-lg text-pretty text-night-muted">
              {agentBand.description}
            </p>
          </div>

          <div className="grid gap-3 lg:col-span-7">
            <ul
              aria-label={agentBand.questionsLabel}
              className="grid gap-3 sm:grid-cols-2"
            >
              {agentBand.questions.map((question) => (
                <li
                  key={question}
                  className="flex items-start gap-3 rounded-2xl bg-night-raised p-4 text-base"
                >
                  <MessageCircleQuestionIcon
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-lichen"
                  />
                  {question}
                </li>
              ))}
            </ul>
            <figure className="grid gap-3 rounded-2xl bg-night-foreground/[0.04] p-5 ring-1 ring-night-foreground/10">
              <figcaption className="flex items-center justify-between gap-3 text-sm text-night-muted">
                <span className="flex items-center gap-2">
                  <BrandMark className="size-5 text-lichen" />
                  <span className="font-medium text-night-foreground">
                    {showcase.author}
                  </span>
                </span>
                <span className="rounded-full bg-night-raised px-2.5 py-1 text-xs font-medium">
                  {preview.label}
                </span>
              </figcaption>
              <blockquote className="text-base leading-relaxed text-pretty">
                {preview.messages[0]}
              </blockquote>
            </figure>
          </div>
        </Container>
      </div>
    </section>
  )
}
