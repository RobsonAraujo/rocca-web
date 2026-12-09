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

In review the owner then asked to bring back the parts of Strata that read as professional: its mark, its palette, its footer and the dashboard's ruled data. The App layout stays; those details sit inside it (see "Brought back from Strata" below).

The references came from a new Awwwards MCP search (AI agent, trading, finance and mobile-app winners, about 45 screened). Three were kept:

- **SPARQ**: the app UI as the hero, a dark AI band of rounded tiles, a dark rounded CTA panel, and the FAQ in two columns.
- **Serus**: a personal agent shown as a dark app UI. Its motion was measured at `cubic-bezier(0.16, 1, 0.3, 1)`, median 575ms.
- **Telescope**: a pill waitlist field on a light neutral field.

## Decision

**Type.** Geist for everything (interface, titles, money), and Geist Mono for small uppercase labels, percentages, tickers and masked account numbers. Both load through `next/font/google`, with no new dependency.

- Titles use weight 600 with tight tracking: the "large title" of a native app.
- There is no serif anywhere in production.
- `text-wordmark` and `font-display` are gone.

**Color.**

- A cool neutral canvas with white surfaces on it, like an app's grouped background.
- **Forest** `oklch(0.29 0.055 162)` is the primary: pill buttons, the avatar, active tabs. The brand green `oklch(0.52 0.12 162)` is the logo, links, gains and highlights on light surfaces.
- **Night**, a green-black, is the landing's dark surface (the full-bleed hero, the agent band, the closing band and the footer, one block) and the auth panel.
- **Forest** is also the Ask Rocca card on the dashboard, where the agent talks to you.
- **Lichen**, a yellow-green, is the accent on Night and Forest only: the hero's emphasis, the dark-surface buttons, the mark on dark.
- Attention is a step darker than the base value, so it keeps 4.5:1 on its own tint.
- Every text pair passes AA. Field outlines pass 3:1.

**Shape.**

- Surfaces are 24px, controls 14px, sheets 28px. Chips, badges and primary buttons are pills.
- Lists are grouped inside white cards (accounts per brokerage, holdings, steps).
- There are no shadows on the page. The floating showcase tiles are the only exception.
- The landing's hero and closing band are full-bleed. An inset rounded hero was tried and rejected in review.

**Logo.** Strata's mark: the cairn drawn as three slabs, each tilted against the one below, in the brand green on light and Lichen on dark. The wordmark is "rocca" in lowercase Geist extra bold, tracked tight (-0.06em), so it reads as one solid block beside the slabs; lowercase is CSS only, so the text stays "Rocca". The owner picked it from five options: Geist semibold title case (the previous one), a hand-drawn geometric wordmark, Geist Mono caps, and Unbounded were rejected. The favicon and the email mark are Lichen slabs on a Forest tile.

- Tried in this round and rejected in review: a lowercase r whose arm is a pebble, then a green app-icon tile with a cairn of flat stones. The owner preferred Strata's mark.

**Brought back from Strata.** The landing keeps the App layout with these details. The dashboard went further: the owner found Strata's dashboard "more powerful", so it is a flat ledger again, set in Geist.

- The app header is split into ruled cells like the landing's, with the current section underlined on its bottom rule. The agent's mode is a mono label. It is solid white, like the landing's bar once scrolled; the demo and preview headers match it.
- The dashboard sections sit flat on the page, not in cards. Each opens with an ink rule and a mono label (`SectionHeading` size `md`). The Ask Rocca card is the one surface.
- The portfolio total as the largest thing on the page: the greeting above it is short (first name, section size). Under the total, when the figures were read ("As of", the oldest holdings fetch), then three ruled columns with mono labels: cash not invested, the largest holding, and how many holdings (`highlights.ts`).
- "Where your money is": a grid of 100 squares, each 1% of the money, 20 by 5 and filled column by column so each type reads as a block (`components/product/waffle-chart.tsx`). The caption says what one square is worth in dollars, so a beginner can picture the amounts. Cash not invested is hatched (`hatch`), and a ruled legend has square swatches and mono percentages. The grid replaced Strata's tall block bar in the third round; the bar stays for the landing and auth.
- Each account's share of the total and each holding's weight in its account as a dark hairline bar with a mono percentage. On wide screens the accounts ledger has column labels (account, share of total, value), and every row keeps those columns.
- New in this round: "What you own most", the five largest holdings added up by symbol across the accounts in the total (`top-holdings.ts`). Its percentages share the allocation's base, so the two sections agree. It states facts and makes no judgment.
- Each brokerage's header row shows its subtotal in the value column.
- The Ask Rocca card lists what the agent may do as ruled mono rows (Read on, Trade off, Move off), in place of a one-line disclaimer.
- The not-connected state is flat too: an ink-ruled heading, empty squares where the money will show, and ruled steps.
- **Paper only.** With no real account but paper ones (the SnapTrade sandbox, a practice account), every figure adds up the paper money instead, and says so: "Paper total", "Pretend money in N paper accounts", "· Paper" on section labels (`TotalScope` in `portfolio-summary.ts`). As soon as a real account exists, only real money counts again. Before this, a paper-only user saw $0.00 and no chart.
- Reference for the third round: AI for Devs (Awwwards, data visualization): a grid where one square is one unit, a legend of squares, captions that state the unit, and ruled mono rows for an agent's actions.
- Mono uppercase section labels in the app.
- The Ask Rocca card in Forest with Lichen.
- The landing's closing band and footer (logo, tagline, links, fine print), now on Night and without the large wordmark.

**Landing header.** The owner kept Strata's header: a bar split into ruled cells (logo, section links, the demo link, the waitlist button). It spans the full width (content up to 90rem, wider than the page's 72rem container) and is 64px tall. At the top of the page it has no surface of its own: it sits on the Night hero in light type, with the logo and the button in Lichen and faint rules. Once the page scrolls it turns into a solid white bar (`HeaderFrame`); a translucent, blurred bar was tried first and the owner preferred white. A floating pill header was tried and rejected.

**Motion.** CSS only:

- Entrances (`animate-rise`) move 8px over 575ms on the expo curve, with siblings 60ms apart.
- Hovers change color or background over 200ms.
- Tappable surfaces shrink to 0.98 when pressed (`press`): native touch feedback.
- All of it turns off under `prefers-reduced-motion`. There are no scroll reveals.

**Scope.** One theme for the whole site. The owner asked for `/demo` and `/preview` to match the site, so the scoping from 0005 is gone:

- The tokens live in `:root`. The `data-theme="rocca"` marker, `components/layout/theme.ts` and Instrument Sans are removed.
- The cairn `Logo`/`LogoMark` pair is deleted. `BrandLogo` and `BrandMark` are the only logo, everywhere.
- The demo and the preview keep their layout (sidebar, cards, the native phone shell) and take the identity's details:
  - mono uppercase labels (`eyebrowClass` in `components/product/section-heading.tsx`, shared with `SectionHeading`);
  - titles and totals on the type scale (`text-section`, `text-title`, `text-display`);
  - Forest for Approve, the main action;
  - Rocca's mark as Lichen on a Forest disc wherever Rocca speaks (`RoccaAvatar`: answers, the Ask field, the Ask button in the tab bar);
  - the mode and "Simulated" chips as mono status labels, like the app's mode status;
  - the track record's figures as ruled cells, like the dashboard's highlights.
- Simulated data keeps its "Simulated" labels.

## Rejected alternatives

- **Keep Strata and swap the serif.** Strata's problem was its structure (rules, indexes, ledgers), not just the font.
- **A dark "console" direction** (Rig AI, Cerebrium). It reads as a developer tool, and the owner chose the app direction.
- **Feature tabs on the landing.** Tabs hide three of the four features from search engines and screen readers until clicked. Four tiles show them all.
- **Generic AI styling** (purple gradients, glass panels). It is excluded by the design guidelines.
