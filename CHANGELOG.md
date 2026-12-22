# Changelog

What changed in each phase, in plain language. Technical reasons live in [`docs/adr/`](docs/adr/README.md).

## Phase 2a · Core components — 2026-12-19

The first 8 building blocks from the Figma page `02 Components › Core components`, each with every Figma variant and a Storybook page.

- **Storybook** catalog: `npm run storybook` ([ADR 0006](docs/adr/0006-storybook-component-catalog.md)).
- **Components:** Button, IconButton, Chip, LocationPill, FieldLabel + PillField, Avatar, UnderlineTabs, BottomNav (+ Logo story).
- **Icons:** the 27 Figma icons mapped to lucide-react ([ADR 0007](docs/adr/0007-lucide-icons.md)).
- **Accessibility built in:** icon buttons require a label, 44px tap areas, keyboard-navigable tabs, avatar fallbacks.
- **Fix:** `cn()` was silently dropping text colors next to Figma text styles; found during visual review against Figma.
- Evidence: [`docs/screenshots/phase-2a-core-components.png`](docs/screenshots/phase-2a-core-components.png).

## Phase 1 · Design tokens — 2026-12-19

- All Figma variables (colors, gradients, radii, shadows, text styles) as CSS variables wired to Tailwind v4 ([ADR 0002](docs/adr/0002-design-tokens-as-css-variables.md)).
- `Logo` with Default / Large / Splash variants.
- Temporary token showcase page in `App.tsx`.

## Phase 0 · Setup — 2026-12-19

- Vite + React 19 + TypeScript project ([ADR 0001](docs/adr/0001-react-vite-typescript.md)).
