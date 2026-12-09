import { landingUi, principles } from "@/features/landing/content"
import { cn } from "@/lib/utils"

import { chip, Container } from "../primitives"

/** Trust row under the hero: the three promises that lower the risk of signing up. */
export function Principles() {
  return (
    <section aria-label={landingUi.principlesLabel} className="pt-16 sm:pt-20">
      <Container>
        <ul className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {principles.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className={cn(chip, "h-auto min-h-11 px-4 py-2 text-left")}
            >
              <Icon aria-hidden className="size-4 shrink-0 text-brand" />
              {label}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
