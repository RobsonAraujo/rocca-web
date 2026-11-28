import Link from "next/link"

import { Card, CardContent } from "@/components/ui/card"
import { siteConfig } from "@/config/site"

import {
  LEGAL_LAST_UPDATED,
  type LegalBlock,
  type LegalDocumentContent,
} from "../content"

const linkClass =
  "font-medium text-foreground underline underline-offset-4 hover:text-brand focus-visible:rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{block}</p>
  return (
    <ul className="list-disc space-y-2 pl-5">
      {block.list.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

/** A Privacy Policy or Terms of Use page: title, date, sections, contact. */
export function LegalDocument({
  document,
}: {
  document: LegalDocumentContent
}) {
  return (
    <Card className="mx-auto max-w-3xl [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(10)]">
      <CardContent>
        <article className="space-y-10 text-base leading-relaxed text-foreground">
          <header className="space-y-3 border-b border-border pb-8">
            <h1 className="text-3xl font-semibold tracking-tight">
              {document.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              Last updated {LEGAL_LAST_UPDATED}
            </p>
            <p>{document.intro}</p>
          </header>

          {document.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="text-lg font-semibold tracking-tight">
                {section.heading}
              </h2>
              {section.blocks.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </section>
          ))}

          <section className="space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">Contact</h2>
            <p>
              {document.contact}{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className={linkClass}
              >
                {siteConfig.contactEmail}
              </a>
              .
            </p>
          </section>

          <p className="border-t border-border pt-8 text-sm">
            <Link href={document.related.href} className={linkClass}>
              {document.related.label}
            </Link>
          </p>
        </article>
      </CardContent>
    </Card>
  )
}
