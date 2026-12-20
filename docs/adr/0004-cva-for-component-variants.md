# 0004. Use `cva` to mirror Figma component variants

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Pedro Barbosa

## Context

Figma components are defined by variant properties (`Button: Style = Primary | Outline…, Size = L | M`). In code we need the same API, type-safe, without a pile of nested ternaries (which is exactly what Figma's raw export produces).

## Options considered

1. **Conditional class strings by hand** — no dependency, but grows into unreadable ternaries and nothing checks that every variant exists.
2. **`class-variance-authority` (cva)** — declares variants as a table; `VariantProps` derives the TypeScript prop types from that table. It's what shadcn/ui uses.
3. **Separate components per variant** (`PrimaryButton`, `OutlineButton`) — explodes the API surface and diverges from Figma.

## Decision

`cva` for every component with Figma variants. Variant **names** follow Figma (lower-cased): `variant="primary-arrow"`, `size="l"`, `tone="lavender"`.

## Consequences

- Good: a Figma variant ↔ a cva key. Reviewers can diff them side by side.
- Good: invalid variants (`size="xl"`) fail at compile time.
- Cost: values that aren't classes (e.g. SVG fill colors that change per variant) still need plain code next to cva.
