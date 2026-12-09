# 0005: Visual identity "Strata", scoped to production

- Status: superseded by [0006](0006-visual-identity-app.md)
- Date: 2026-12-08

## Context

The production pages (landing, auth, legal, dashboard) looked like a generic SaaS template: pill eyebrows, shadowed floating cards, icon-chip rows, bento grids and a dashboard that led with a disabled chat. The redesign needed an identity of its own without touching `/demo` and `/preview`, which are recorded for investors and are frozen until they're deleted.

The direction came from evidence collected with the Awwwards MCP (live captures, motion fingerprints, hover and scroll censuses, mobile comparisons) on five references: Evolve Private Wealth, monolayer, AI for Devs, Viewz and Serein Wealth.

## Decision

**Motif.** Rocca means rock and the mark was already a cairn. The identity takes rock strata as its motif: layered horizontal bands, hairline rules instead of cards, and a portfolio drawn as a stack of layers by asset type.

**Logo.** Three slabs, each tilted against the one below, shorter toward the top (`BrandMark` in `components/layout/logo.tsx`). It reads as balanced stones, as strata and as a stacked allocation, so the logo and the main data graphic share one idea. The wordmark is set in Instrument Serif (`BrandLogo`). The favicon (`app/icon.svg`) and the email mark (`public/brand/rocca-mark.png`, 96px) are Lichen on Forest.

Four variants were drawn and compared at 16, 32, 48 and 200px, on paper and on Forest: rounded pills, flat rectangles, two slabs under a pebble, and tilted stones. The tilted stones won. The others read as a toy stack, a generic "layers" icon and a "user" glyph.

**Color.**

- Paper and Ink (a green-black) carry the pages, with a deep green primary.
- **Forest** marks the moments where Rocca speaks: the Ask Rocca panel, the auth brand panel and the landing's closing band. **Lichen** is its accent and only appears on Forest.
- Brand green and the tone colors keep their hues. Attention is a step darker, because paper is darker than white.
- Every text pair passes AA, and field outlines pass 3:1 against paper.

**Type.**

- Instrument Sans for interface and money.
- Instrument Serif (`font-display`) for statements, page titles and the closing wordmark.
- IBM Plex Mono (`font-mono`) for labels, tickers, masked numbers, indexes and dates, never below 12px.
- New tokens: `text-hero`, `text-statement`, `text-wordmark`.

**Motion.** CSS only, taken from what the references measured:

- Entrances (`animate-rise`): 700ms on `cubic-bezier(0.16, 1, 0.3, 1)`, siblings 70ms apart through `--i`.
- Hovers: color and background only, 300ms on `cubic-bezier(0.22, 1, 0.36, 1)`.
- Controls: 200ms.
- Bars grow from the left (`animate-grow-x`).
- All of it turns off under `prefers-reduced-motion`. No reveal ever hides content until scroll.

**Scope.** The Strata tokens live in `:root:has([data-theme="rocca"])` in `globals.css`:

- Production roots spread `productionTheme` from `components/layout/theme.ts`. Those roots are the landing, the auth layout, the legal layout and the app shell.
- `:root` keeps the previous values, so `/demo` and `/preview` render exactly as before.
- Radii, the heading font and the mono font read `--ui-*` variables, so each scope sets its own.
- Shared components change only through tokens. Their markup stays the same.

## When the demo is removed

1. Move the values of the `:root:has([data-theme="rocca"])` block into `:root` and delete the block.
2. Delete `components/layout/theme.ts` and every `{...productionTheme}`.
3. Replace `Logo` and `LogoMark` with `BrandLogo` and `BrandMark` under the old names.
4. `lib/email/__tests__/theme.test.ts` then only needs to read `:root`.

## Rejected alternatives

- **Restyle `:root` for everyone.** It's the simplest option, but it would change the frozen demo.
- **Edit the demo to opt out.** That breaks the rule that no demo file is touched.
- **Smooth scroll (Lenis), pinned or scrubbed sections, ambient loops.** Three of the references use them. They hijack scrolling, add a dependency and hurt accessibility; a money app should feel calm.
- **Scroll reveals that start at `opacity: 0`.** Two references left blank captures this way. Content must render without scrolling or JavaScript.
- **A geometric sans (Outfit) as the display face.** It reads as generic. The serif gives the statements a human voice.
- **The other three logo variants** (see Decision).
