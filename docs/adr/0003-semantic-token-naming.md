# 0003. Semantic class names in code, Figma names in CSS variables

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Pedro Barbosa

## Context

Figma token names are paths like `color/text/primary` or `color/border/default`. Turned into Tailwind classes literally they read badly: `text-text-primary`, `border-border-default`, because Tailwind already uses `text-`/`border-` as prefixes.

## Options considered

1. **Literal names** (`text-text-primary`) — zero mapping to remember, but noisy JSX.
2. **Semantic aliases** (`text-ink`, `border-line`, `bg-lavender` + `text-lavender-ink`) — readable JSX; the alias is defined once in `@theme`.

## Decision

Keep Figma names in the `--nc-*` variables (the contract with design), and use short semantic aliases for the Tailwind classes. Pastel pairs always come as `bg-{tone}` + `text-{tone}-ink`, so contrast pairs stay together.

## Consequences

- Good: JSX reads like the design intent (`text-ink-secondary`, `bg-dark-card`).
- Cost: a lookup table to learn. It lives in `docs/LEARNING.md` and in the `@theme` block itself.
