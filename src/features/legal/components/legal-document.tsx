import Link from "next/link"

import { slugify } from "@/lib/text"

import {
  LEGAL_LAST_UPDATED,
  type LegalBlock,
  type LegalDocumentContent,
  legalUi,
} from "../content"

const linkClass =
  "font-medium text-foreground underline underline-offset-4 transition-colors duration-300 ease-out-quint outline-none hover:text-brand focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

const index = (position: number) => String(position + 1).padStart(2, "0")

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{block}</p>
  return (
    <ul className="grid list-disc gap-2 pl-5 marker:text-muted-foreground">
      {block.list.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

/**
 * A Privacy Policy or Terms of Use page: a serif title and the date, then
 * numbered sections at a reading measure, with a sticky table of contents
 * beside them on wide screens. The legal text itself comes from content.
 */
export function LegalDocument({
  document,
}: {
  document: LegalDocumentContent
}) {
  const sections = document.sections.map((section) => ({
    ...section,
    id: slugify(section.heading),
  }))

  return (
    <article className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-16">
      <header className="grid gap-5 border-b border-foreground pb-10 lg:col-span-2">
        <p className="font-mono text-eyebrow text-muted-foreground uppercase">
          {legalUi.lastUpdated} {LEGAL_LAST_UPDATED}
        </p>
        <h1 className="animate-rise font-display text-statement">
          {document.title}
        </h1>
        <p className="max-w-[68ch] text-lg text-pretty text-muted-foreground">
          {document.intro}
        </p>
      </header>

      <nav
        aria-label={legalUi.contents}
        className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
      >
        <p className="font-mono text-eyebrow text-muted-foreground uppercase">
          {legalUi.contents}
        </p>
        <ol className="mt-3 grid border-t">
          {sections.map((section, position) => (
            <li key={section.id} className="border-b">
              <a
                href={`#${section.id}`}
                className="grid grid-cols-[2rem_minmax(0,1fr)] py-2.5 text-sm text-muted-foreground transition-colors duration-300 ease-out-quint outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                <span aria-hidden className="font-mono text-xs leading-5">
                  {index(position)}
                </span>
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid max-w-[68ch] gap-12 text-base leading-relaxed">
        {sections.map((section, position) => (
          <section
            key={section.id}
            id={section.id}
            className="grid scroll-mt-24 gap-4"
          >
            <h2 className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline text-xl font-medium tracking-tight">
              <span
                aria-hidden
                className="font-mono text-sm font-normal text-muted-foreground"
              >
                {index(position)}
              </span>
              {section.heading}
            </h2>
            <div className="grid gap-4 sm:pl-10">
              {section.blocks.map((block, blockIndex) => (
                <Block key={blockIndex} block={block} />
              ))}
            </div>
          </section>
        ))}

        <p className="border-t pt-8 text-sm">
          <Link href={document.related.href} className={linkClass}>
            {document.related.label}
          </Link>
        </p>
      </div>
    </article>
  )
}
