# 0008. Build components before screens

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Pedro Barbosa

## Context

There was pressure to see full screens quickly. Two orders were possible: screen by screen (creating components as each screen needs them), or all components first (from `02 Components`) and then assemble screens.

## Options considered

1. **Screen by screen** — first screen visible sooner; but each component is shaped by the first screen that uses it and patched for the next, which produces inconsistent variants.
2. **Components first** — each component is built once from its own Figma definition with every variant, reviewed in Storybook, then screens become assembly.

## Decision

Components first, split in two PRs to keep reviews small: **2a** core components (`Core components` section) and **2b** pattern/card components.

## Consequences

- Good: screens in Phase 3 contain almost no new styling decisions.
- Cost: the first complete screen appears later.
