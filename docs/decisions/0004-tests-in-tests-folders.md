# 0004: Tests live in `__tests__` folders

- Status: accepted
- Date: 2026-11-29

## Context

Tests sat next to the code as `*.test.ts(x)`. In busy folders (`features/brokerage`, `features/preview`) half the files were tests, so finding the source meant reading past them, and per-feature `test-utils` looked like production modules.

## Decision

- Every test goes into a `__tests__` folder in the same directory as the code it tests: `components/sign-in-form.tsx` → `components/__tests__/sign-in-form.test.tsx`. Integration tests (`*.integration.test.ts`) follow the same rule.
- Per-feature test helpers move to `features/<feature>/__tests__/test-utils.ts(x)`.
- Imports from a `__tests__` folder use `../` for the code under test and `@/` for anything further up, so the "no `../../`" rule keeps holding.
- File paths that aren't imports (`toMatchFileSnapshot`, `readFileSync`) stay relative to the test file. The generated email HTML stays where it was.
- The Vitest `include` patterns stay broad (`src/**/*.test.{ts,tsx}`), so a misplaced test still runs instead of being silently skipped. Coverage excludes `src/**/__tests__/**`.

## Rejected alternatives

- **A top-level `tests/` tree mirroring `src/`.** Tests drift away from the code they cover, and moving a feature means moving two trees.
- **Keeping tests beside the source.** It's what we had; the folders got noisy.
- **Restricting Vitest to `__tests__/**`.** It would enforce the convention, but a test in the wrong place would pass CI by not running at all.
