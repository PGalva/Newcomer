# 0016. Back end: Rails 8.1 in API mode with PostgreSQL

- **Status:** Accepted
- **Date:** 2026-12-26
- **Deciders:** Pedro Barbosa

## Context

The front end is complete (Phases 1–3) and keeps its data in localStorage: every visitor sees their own copy, nobody can talk to anybody, and nothing survives a new browser. The next step is a server that stores questions, meetups and messages for everyone.

Options considered:

1. **Node + TypeScript (Fastify/Hono).** Same language as the front, types shared across the two apps. New framework to learn.
2. **Python + FastAPI.** Closest to the AI-engineering ecosystem.
3. **Ruby on Rails (API mode).** Five years of production experience; conventions for everything we need (migrations, validations, authentication generator, Action Cable for realtime chat).

## Decision

Option 3: `rails new api --api -d postgresql` (Rails 8.1.4.1), keeping only what we use now:

- **API mode:** no views, sessions or asset pipeline; controllers inherit from `ActionController::API` and render JSON.
- **PostgreSQL 17** in every environment, run locally with Docker Compose. Same engine in development, CI and production avoids "works on my machine" differences (JSON columns, case-sensitive matching, timestamps).
- **Versioned routes** under `/api/v1`, so a later v2 can change responses without breaking an older app.
- **Skipped for now:** Kamal/Docker/Thruster (deploy), Solid Cache/Queue/Cable (they need extra databases), Action Mailer/Mailbox/Text, Active Storage. Each can be added when a phase needs it.
- **Kept:** Action Cable (realtime chat, Phase 4e), RuboCop omakase, Brakeman, bundler-audit, `bin/ci`.
- **Ruby 3.3.14+**: Brakeman flags earlier 3.3 releases for CVE-2026-132825.

## Consequences

- Good: fastest path to a real back end; the learning focus moves to architecture (how front and back talk, data modelling, realtime) instead of syntax.
- Good: Rails' conventions map cleanly onto the contexts we already have (one context ≈ one resource).
- Cost: two languages in one repo. Types are not shared automatically; the JSON contract is written down in serializers and checked by tests.
- Cost: Postgres must be running for the API and its tests (`docker compose up -d db`).
