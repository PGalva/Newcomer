# 0006. Storybook as the component catalog

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Pedro Barbosa

## Context

Phase 2 builds ~20 components from the Figma page `02 Components` before any screen exists. Each one must be reviewed in isolation, with all its variants, against Figma. The result also has to work as portfolio evidence of the design system.

## Options considered

1. **In-app catalog route (`/dev/components`)** — zero dependencies, ready in minutes; but no auto-generated props docs, no a11y tooling, and it ships inside the app bundle.
2. **Storybook** — industry standard; each Figma variant becomes a "story"; props tables are generated from TypeScript; the a11y addon checks contrast on every story; can be published as a static site and linked from the portfolio. Cost: more dependencies and a second dev server.

## Decision

**Storybook 11** (`@storybook/react-vite`), chosen by Pedro as "the most appropriate for organisation". Addons kept minimal:

- `@storybook/addon-docs`: props tables and docs pages.
- `@storybook/addon-a11y`: contrast/ARIA checks, matching the project rule "text contrast ≥ 4.5:1".

The installer also proposed Vitest browser tests, Playwright and Chromatic. **Rejected for now**: they add a headless browser download and a paid visual-review service before we have a single screen. Revisit in a testing ADR.

Stories live next to their component (`Button.tsx` + `Button.stories.tsx`).

## Consequences

- Good: `npm run storybook` → every component and variant in one place, with the Figma node ID in each story's description.
- Good: `npm run build-storybook` produces a static site for the portfolio.
- Cost: ~a dozen dev dependencies; Storybook upgrades every few months.
