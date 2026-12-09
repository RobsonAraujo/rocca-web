import Link from "next/link"

import { slugify } from "@/lib/text"

import {
  LEGAL_LAST_UPDATED,
  type LegalBlock,
  type LegalDocumentContent,
  legalUi,
} from "../content"

const linkClass =
  "rounded-sm font-medium text-brand underline-offset-4 transition-colors outline-none hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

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
 * A Privacy Policy or Terms of Use page: a large title and the date, then
 * numbered sections on one white sheet at a reading measure, with a sticky
 * contents card beside them on wide screens. The legal text itself comes
 * from content.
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
    <article className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-8">
      <header className="grid justify-items-start gap-4 px-1 pb-2 lg:col-span-2">
        <p className="inline-flex h-7 items-center rounded-full bg-card px-3 text-xs font-medium text-muted-foreground ring-1 ring-foreground/10">
          {legalUi.lastUpdated} {LEGAL_LAST_UPDATED}
        </p>
        <h1 className="animate-rise text-title">{document.title}</h1>
        <p className="max-w-[68ch] text-lg text-pretty text-muted-foreground">
          {document.intro}
        </p>
      </header>

      <nav
        aria-label={legalUi.contents}
        className="hidden rounded-xl bg-card p-3 ring-1 ring-foreground/10 lg:sticky lg:top-24 lg:block lg:self-start"
      >
        <p className="px-3 pt-2 pb-1 text-eyebrow text-muted-foreground uppercase">
          {legalUi.contents}
        </p>
        <ol className="grid">
          {sections.map((section, position) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="grid grid-cols-[1.5rem_minmax(0,1fr)] rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                <span aria-hidden className="tabular-nums">
                  {position + 1}
                </span>
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid gap-10 rounded-xl bg-card p-6 text-base leading-relaxed ring-1 ring-foreground/10 sm:p-10">
        {sections.map((section, position) => (
          <section
            key={section.id}
            id={section.id}
            className="grid max-w-[68ch] scroll-mt-24 gap-4"
          >
            <h2 className="flex items-baseline gap-3 text-xl font-semibold tracking-tight">
              <span
                aria-hidden
                className="text-base font-medium text-brand tabular-nums"
              >
                {position + 1}
              </span>
              {section.heading}
            </h2>
            <div className="grid gap-4">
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
