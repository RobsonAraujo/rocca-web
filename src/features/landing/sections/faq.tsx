import { SectionHeading } from "@/components/product/section-heading"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { faq } from "@/features/landing/content"

import { Section } from "../primitives"

export function Faq() {
  return (
    <Section id="faq" aria-labelledby="faq-title">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-8">
        <SectionHeading
          index="04"
          eyebrow={faq.eyebrow}
          title={faq.title}
          id="faq-title"
          size="lg"
          className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start"
        />

        <Accordion className="border-y border-foreground lg:col-span-8">
          {faq.items.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger className="min-h-16 gap-4 py-5 text-lg font-medium transition-colors duration-300 ease-out-quint hover:text-brand hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="max-w-prose pb-6 text-base leading-relaxed text-muted-foreground">
                <p>{item.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  )
}
