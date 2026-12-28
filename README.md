# Newcomer

A hyper-local community app for people who just moved to a new city: a survival checklist for the first weeks, a Q&A feed with neighbours who have "been there", meetups, local deals and group chats. First city: West Vancouver, BC.

Designed in Figma, built by Pedro Barbosa (UX Engineer) as a design-to-code case study.

## Stack

| App | Folder | Stack |
|---|---|---|
| Web | [`apps/web`](apps/web) | React 19 · Vite · TypeScript · TanStack Query · Tailwind CSS v4 · shadcn/ui conventions (Radix) · lucide-react · React Router · MapLibre GL JS · Storybook 11 |
| API | [`apps/api`](apps/api) | Ruby on Rails 8.1 (API mode) · PostgreSQL 17 · Minitest · RuboCop · Brakeman |

Mobile-first at 390px, touch targets ≥ 44px, text contrast ≥ 4.5:1. One repository for both apps ([ADR 0017](docs/adr/0017-monorepo.md)).

## Run it

You need Node 22+, Ruby 3.3.14+ and Docker.

```bash
# 1. Database (once per session)
docker compose up -d db

# 2. API on http://localhost:3000
cd apps/api
bundle install
bin/rails db:prepare     # creates the databases, runs migrations and seeds
bin/rails server

# 3. Web app on http://localhost:5173 (another terminal)
cd apps/web
npm install
npm run dev              # /api/* is proxied to Rails
npm run storybook        # component catalog on http://localhost:6006
```

Check the two talk to each other: open http://localhost:5173/api/v1/health. Demo login: `allora@newcomer.test` / `newcomer-demo`.

Tests: `cd apps/api && bin/ci` (lint, security, tests) · `cd apps/web && npm run build` (type check + build). Both run on every PR in GitHub Actions.

## How the project is documented

| Where | What |
|---|---|
| [`CHANGELOG.md`](CHANGELOG.md) | What changed in each phase, in plain language |
| [`docs/adr/`](docs/adr/README.md) | Architecture Decision Records: why each technical choice was made |
| [`docs/LEARNING.md`](docs/LEARNING.md) | Study guide: concepts introduced in each phase, with questions |
| Pull requests | One branch + PR per phase, one commit per component |

## Roadmap

- [x] Phase 0 · Setup
- [x] Phase 1 · Design tokens from Figma
- [x] Phase 2a · Core components + Storybook
- [x] Phase 2b · Pattern and card components
- [x] Phase 3a · Onboarding screens (Splash, Welcome, Login, Location)
- [x] Phase 3b · Survival Hub and Deals
- [x] Phase 3c-1 · Home, Meetups map, Question thread
- [x] Phase 3c-2 · Chat, Group chat, Profile
- [x] Phase 4a · Monorepo, Rails API, PostgreSQL, CI
- [x] Phase 4b · Data model (migrations + seeds from the mocks)
- [x] Phase 4c-1 · Sign in (cookie sessions) and read endpoints
- [x] Phase 4c-2 · Write endpoints (ask, answer, vote, join, message, save) and authorization
- [x] Phase 4d-1 · Sign in, sign up and Location against the API (TanStack Query)
- [x] Phase 4d-2 · Hub checklist, Deals and Meetups from the API (optimistic updates)
- [x] Phase 4d-3 · Q&A, Chat and Profile from the API; no more mocks or localStorage in the app
- [x] Phase 4e · Realtime chat (Action Cable)
- [x] Phase 5a · Deploy files: Vercel (web) + Render (API, Postgres), see [docs/DEPLOY.md](docs/DEPLOY.md)
- [ ] Phase 5b · PWA: install on the phone

## Design source

Figma file `Newcomer` (v2): `01 Foundations` → tokens, `02 Components` → `apps/web/src/components/ui`, `03 Flows` → screens. Each component and story names its Figma node ID.
