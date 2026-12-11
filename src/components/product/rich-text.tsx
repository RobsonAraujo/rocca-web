import { Fragment, type ReactNode } from "react"

import { cn } from "@/lib/utils"

type Block =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }

const BULLET = /^\s*[-*•]\s+/
const NUMBERED = /^\s*\d+[.)]\s+/
/** A Markdown heading marker: the line is kept, as a bold paragraph. */
const HEADING = /^\s*#{1,6}\s+/

/**
 * Splits model text into paragraphs and lists. Blank lines end a paragraph;
 * "- " / "* " lines are bullets, "1. " lines a numbered list. Anything else
 * Markdown-like stays as plain text.
 */
export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let paragraph: string[] = []

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ kind: "paragraph", text: paragraph.join(" ") })
      paragraph = []
    }
  }

  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim()
    if (line === "") {
      flushParagraph()
      continue
    }
    const ordered = NUMBERED.test(line)
    if (ordered || BULLET.test(line)) {
      flushParagraph()
      const item = line.replace(ordered ? NUMBERED : BULLET, "")
      const last = blocks.at(-1)
      if (last?.kind === "list" && last.ordered === ordered) {
        last.items.push(item)
      } else {
        blocks.push({ kind: "list", ordered, items: [item] })
      }
      continue
    }
    if (HEADING.test(line)) {
      flushParagraph()
      blocks.push({
        kind: "paragraph",
        text: `**${line.replace(HEADING, "").replace(/\*\*/g, "")}**`,
      })
      continue
    }
    paragraph.push(line)
  }
  flushParagraph()
  return blocks
}

/** "**bold**" spans as <strong>; everything else as text. */
function inline(text: string): ReactNode {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="font-semibold">
        {part}
      </strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  )
}

/**
 * Text written by a model, shown safely: paragraphs, bullet and numbered
 * lists and **bold** become React elements, and nothing else is
 * interpreted. No HTML is ever parsed, so a model (or a prompt injection
 * through a news headline) can't put markup or links on the page.
 */
export function RichText({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  return (
    <div className={cn("grid gap-2.5 leading-relaxed text-pretty", className)}>
      {parseBlocks(text).map((block, index) => {
        if (block.kind === "paragraph") {
          return <p key={index}>{inline(block.text)}</p>
        }
        const List = block.ordered ? "ol" : "ul"
        return (
          <List
            key={index}
            className={cn(
              "grid gap-1 pl-5",
              block.ordered ? "list-decimal" : "list-disc",
            )}
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{inline(item)}</li>
            ))}
          </List>
        )
      })}
    </div>
  )
}
