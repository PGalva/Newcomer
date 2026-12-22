# 0007. lucide-react for the Figma icon set

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Pedro Barbosa

## Context

The Figma `Icons` section (`232:2`) has 27 stroke icons, 24px, stroke 1.9, and each icon's description says "lucide-style. React: lucide-react".

## Options considered

1. **lucide-react** — the same icons the design was drawn from; tree-shaken (only imported icons ship); props for size and stroke.
2. **Export SVGs from Figma** — exact paths, but 27 files to maintain and no tree-shaking helper.

## Decision

lucide-react, with one mapping file (`src/components/icons.ts`) from Figma names to lucide components (`hub → ShieldCheck`, `more → Ellipsis`…). Default `strokeWidth={1.9}` to match Figma.

## Consequences

- Good: components import `Icon.hub` instead of guessing the lucide name.
- Cost: if the design draws a custom icon later, it needs its own SVG component.
