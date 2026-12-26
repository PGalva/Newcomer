# 0017. One repository for web and API (monorepo)

- **Status:** Accepted
- **Date:** 2026-12-26
- **Deciders:** Pedro Barbosa

## Context

With a back end, the project has two apps. They change together: a new screen often needs a new endpoint, and a renamed field touches both sides.

Options considered:

1. **Two repositories** (`Newcomer` and `Newcomer-api`). Clear separation, but two histories, two PRs per feature and no single place to see the whole project.
2. **One repository with `apps/web` and `apps/api`.**

## Decision

Option 2.

```
Newcomer/
├── apps/
│   ├── web/      React + Vite (moved here with git mv, history kept)
│   └── api/      Rails 8.1 API
├── docs/         ADRs, learning guide, screenshots (shared)
├── compose.yaml  PostgreSQL for development
└── .github/      CI for both apps, PR template
```

- No workspace tool (Nx, Turborepo) yet: two apps in two languages don't share packages, so each keeps its own package manager (`npm` and `bundle`).
- In development the web app calls relative paths (`/api/v1/...`) and **Vite's proxy** forwards them to Rails on :3000. To the browser it's one origin, so no CORS configuration is needed.
- CI runs one job per app; a failure in one doesn't hide the other.

## Consequences

- Good: one PR can show a feature end to end (migration, endpoint, screen), which is what a portfolio reviewer wants to see.
- Good: shared docs and one changelog.
- Cost: paths changed: front-end commands now run in `apps/web`. Old links to `src/...` point to `apps/web/src/...`.
- Cost: CI runs both jobs on every PR, even when only one app changed (acceptable at this size; path filters later if it gets slow).
