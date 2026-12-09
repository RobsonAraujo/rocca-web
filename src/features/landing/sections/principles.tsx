import { landingUi, principles } from "@/features/landing/content"

import { Container, indexLabel } from "../primitives"

/** Trust row under the hero: the three promises that lower the risk of signing up. */
export function Principles() {
  return (
    <section aria-label={landingUi.principlesLabel}>
      <Container>
        <ul className="grid border-b md:grid-cols-3 md:divide-x">
          {principles.map(({ label }, position) => (
            <li
              key={label}
              className="flex items-baseline gap-4 border-t py-6 md:border-t-0 md:px-6 md:py-8 md:first:pl-0"
            >
              <span
                aria-hidden
                className="font-mono text-sm text-muted-foreground"
              >
                {indexLabel(position)}
              </span>
              <span className="text-lg text-balance">{label}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
