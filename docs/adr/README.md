# Architecture Decision Records

Short documents that capture **one** architecture decision each: the context, the options we weighed, what we chose and what it costs us. They are never edited after being accepted; if a decision changes, a new ADR supersedes the old one.

Format: lightweight [MADR](https://adr.github.io/madr/). Copy `0000-template.md` to start a new one.

| # | Decision | Status | Phase |
|---|---|---|---|
| [0001](0001-react-vite-typescript.md) | React + Vite + TypeScript as the front-end stack | Accepted | 0 |
| [0002](0002-design-tokens-as-css-variables.md) | Design tokens as CSS variables mapped with Tailwind v4 `@theme` | Accepted | 1 |
| [0003](0003-semantic-token-naming.md) | Semantic class names in code, Figma names in CSS variables | Accepted | 1 |
| [0004](0004-cva-for-component-variants.md) | `cva` to mirror Figma component variants | Accepted | 1 |
| [0005](0005-shadcn-copy-in-components.md) | shadcn/ui as copy-in source code, not a dependency | Accepted | 1 |
| [0006](0006-storybook-component-catalog.md) | Storybook as the component catalog | Accepted | 2 |
| [0007](0007-lucide-icons.md) | lucide-react for the Figma icon set | Accepted | 2 |
| [0008](0008-component-build-order.md) | Build components before screens | Accepted | 2 |
| [0009](0009-stateless-pattern-components.md) | Pattern components are stateless: data in, events out | Accepted | 2b |
| [0010](0010-onboarding-context-localstorage.md) | Onboarding state in React Context, persisted in localStorage | Superseded by 0022 | 3a |
| [0011](0011-independent-contexts.md) | One context per concern: Checklist and Saved next to Onboarding | Superseded by 0022 | 3b |
| [0012](0012-maplibre-openfreemap.md) | Real map with MapLibre GL JS and OpenFreeMap tiles | Accepted | 3c-1 |
| [0013](0013-community-context.md) | Community state (questions, answers, helpful) in its own context | Superseded by 0022 | 3c-1 |
| [0014](0014-chat-context.md) | Chat state in its own context, unread derived from read markers | Superseded by 0022 | 3c-2 |
| [0015](0015-profile-derived-state.md) | The Profile stores nothing: numbers and tabs are derived | Accepted | 3c-2 |
| [0016](0016-rails-api-postgres.md) | Back end: Rails 8.1 in API mode with PostgreSQL | Accepted | 4a |
| [0017](0017-monorepo.md) | One repository for web and API (monorepo) | Accepted | 4a |
| [0018](0018-data-model.md) | Data model: store facts, derive results | Accepted | 4b |
| [0019](0019-cookie-sessions.md) | Sign in with a signed, httpOnly session cookie | Accepted | 4c-1 |
| [0020](0020-json-contract-serializers.md) | The JSON contract: plain Ruby serializers in camelCase | Accepted | 4c-1 |
| [0021](0021-authorization-and-idempotent-writes.md) | Authorization by scoping to the signed-in user, and idempotent toggles | Accepted | 4c-2 |
| [0022](0022-server-state-tanstack-query.md) | Server state with TanStack Query | Accepted | 4d-1 |
| [0023](0023-optimistic-updates.md) | Optimistic updates for toggles, and one id per content item | Accepted | 4d-2 |
| [0024](0024-live-chat-action-cable.md) | Live chat with Action Cable, one stream per person | Accepted | 4e |
| [0025](0025-deploy-vercel-render.md) | Deploy: web on Vercel, API and Postgres on Render, a ticket for the socket | Accepted | 5a |
