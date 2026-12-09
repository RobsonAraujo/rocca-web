# 0006: Visual identity "App", replacing Strata

- Status: accepted
- Date: 2026-12-09
- Supersedes: [0005](0005-visual-identity-strata.md)

## Context

Strata (0005) was rejected in review. It stayed too close to the earlier pages: ruled sections, a serif and mono labels read as editorial rather than as a product. The owner asked to start over with a modern layout from new references, and to drop the serif.

The owner chose three things:

- a native fintech app feel;
- the existing Rocca green as the only accent;
- a redrawn logo.

The references came from a new Awwwards MCP search (AI agent, trading, finance and mobile-app winners, about 45 screened). Three were kept:

- **SPARQ**: the app UI as the hero, a dark AI band of rounded tiles, a dark rounded CTA panel, and the FAQ in two columns.
- **Serus**: a personal agent shown as a dark app UI. Its motion was measured at `cubic-bezier(0.16, 1, 0.3, 1)`, median 575ms.
- **Telescope**: a pill waitlist field on a light neutral field.

## Decision

**Type.** Geist for everything (interface, titles, money), and Geist Mono only for tickers and masked account numbers. Both load through `next/font/google`, with no new dependency.

- Titles use weight 600 with tight tracking: the "large title" of a native app.
- There is no serif anywhere in production.
- `text-wordmark` and `font-display` are gone.

**Color.**

- A cool neutral canvas with white surfaces on it, like an app's grouped background.
- The brand green `oklch(0.52 0.12 162)` is the primary: pill buttons, active tabs, gains.
- **Night**, a green-black, marks the moments where Rocca speaks: the Ask Rocca card, the auth panel, the landing's agent band and closing panel. **Night accent**, a light mint, lives only on Night.
- Attention is a step darker than the base value, so it keeps 4.5:1 on its own tint.
- Every text pair passes AA. Field outlines pass 3:1.

**Shape.**

- Surfaces are 24px, controls 14px, sheets 28px. Chips, badges and primary buttons are pills.
- Lists are grouped inside white cards (accounts per brokerage, holdings, steps).
- There are no shadows on the page. The floating header and the floating showcase tiles are the only exceptions.

**Data.** The allocation is a segmented bar like a phone's storage meter: rounded segments with gaps, and a legend under it (`components/product/segmented-bar.tsx`).

**Logo.** An app icon: a green squircle with a cairn of three flat stones, smaller toward the top. "Rocca" means rock, and a balanced stack stands for a balanced portfolio: the brand's original idea, redrawn flatter so it doesn't read as a person.

- The wordmark is Geist semibold.
- The favicon and the email mark are the same tile.
- The owner picked it from a sheet compared at 16–140px, on light and on Night. The other candidates were a fortress tower ("rocca" is Italian for fortress), a geometric R, a faceted stone and a pebble with a dot.
- A first pick, a lowercase r whose arm is a pebble, was shipped briefly and rejected in review.

**Landing header.** The owner kept Strata's header: a full-width bar split into ruled cells (logo, section links, the demo link, the waitlist button). Only the logo and the type changed. A floating pill header was tried and rejected.

**Motion.** CSS only:

- Entrances (`animate-rise`) move 8px over 575ms on the expo curve, with siblings 60ms apart.
- Hovers change color or background over 200ms.
- Tappable surfaces shrink to 0.98 when pressed (`press`): native touch feedback.
- All of it turns off under `prefers-reduced-motion`. There are no scroll reveals.

**Scope.** The same scoping as 0005, with new values:

- The tokens live in `:root:has([data-theme="rocca"])`.
- `:root` keeps the demo's values.
- The sans font now reads `--ui-font-sans` as well, so `/demo` and `/preview` keep Instrument Sans.

## When the demo is removed

The steps in 0005 still apply. Instrument Sans can then leave `app/layout.tsx`.

## Rejected alternatives

- **Keep Strata and swap the serif.** Strata's problem was its structure (rules, indexes, ledgers), not just the font.
- **A dark "console" direction** (Rig AI, Cerebrium). It reads as a developer tool, and the owner chose the app direction.
- **Feature tabs on the landing.** Tabs hide three of the four features from search engines and screen readers until clicked. Four tiles show them all.
- **Generic AI styling** (purple gradients, glass panels). It is excluded by the design guidelines.
