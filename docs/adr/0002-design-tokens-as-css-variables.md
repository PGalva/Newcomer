# 0002. Design tokens as CSS variables mapped with Tailwind v4 `@theme`

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Pedro Barbosa

## Context

The Figma file defines a "Newcomer" variable collection (Light + draft Dark mode), where every variable already declares a WEB code syntax of `var(--nc-…)`. We want one source of truth so a color change in Figma is a one-line change in code.

## Options considered

1. **CSS variables in `:root` + Tailwind v4 `@theme inline`** — tokens live in plain CSS with the exact Figma names; Tailwind generates classes from them. Theming (dark mode) is just overriding variables under `.dark`.
2. **`tailwind.config.js` with hex values** — the Tailwind v3 way. Values are duplicated in JS, can't change at runtime, and the config is deprecated-style in v4.
3. **CSS-in-JS theme object (styled-components, etc.)** — runtime cost, a second styling system next to shadcn/ui (which is Tailwind-based).

## Decision

Option 1. `src/index.css` has three layers: `:root` tokens (`--nc-*`), `@theme inline` mapping (`--color-page: var(--nc-bg-page)`), and `@utility` text styles (`text-heading-l`, `text-eyebrow`…).

## Consequences

- Good: `--nc-*` names match Figma 1:1; designers and developers search for the same string.
- Good: dark mode will be a `.dark { … }` block, no component changes.
- Cost: values are still copied by hand from Figma. Follow-up: a script that reads Figma variables and writes `:root` could automate this later.
