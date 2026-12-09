import { SectionHeading } from "@/components/product/section-heading"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { faq } from "@/features/landing/content"

import { Section } from "../primitives"

/** Questions as rounded rows in two columns, each opening in place. */
export function Faq() {
  return (
    <Section id="faq" aria-labelledby="faq-title">
      <SectionHeading
        eyebrow={faq.eyebrow}
        title={faq.title}
        id="faq-title"
        size="lg"
        align="center"
      />

      <Accordion className="mt-12 grid items-start gap-3 md:grid-cols-2">
        {faq.items.map((item) => (
          <AccordionItem
            key={item.question}
            value={item.question}
            className="rounded-lg bg-card px-5 ring-1 ring-foreground/10 not-last:border-b-0"
          >
            <AccordionTrigger className="min-h-16 gap-4 py-4 text-base font-semibold hover:no-underline">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-base leading-relaxed text-muted-foreground">
              <p>{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  )
}
