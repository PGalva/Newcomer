# 0005. shadcn/ui as copy-in source code, not a dependency

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Pedro Barbosa

## Context

We want accessible primitives (tabs, avatar with fallback, dialogs, sheets) without fighting a library's look, because the Newcomer look is very custom (pills, gradients, serif accents).

## Options considered

1. **shadcn/ui (copy-in)** — the CLI copies the component source into `src/components/ui`; we own and restyle it. Built on Radix primitives for a11y.
2. **MUI / Chakra (installed library)** — fast start, but heavy theming overrides to reach the Figma look, and upgrades can break custom styling.
3. **Everything from scratch** — full control, but we'd re-implement keyboard handling and ARIA for tabs, dialogs, etc.

## Decision

shadcn/ui conventions (`components.json`, `cn()` helper, `@/` alias). Primitives are added only when a component needs real behaviour (keyboard, focus, ARIA). Pure visual components (Chip, Button) are written directly with Tailwind + cva.

## Consequences

- Good: no runtime UI library to upgrade; the code is ours and readable in PRs.
- Cost: we maintain the copied code. Acceptable for ~20 components.
