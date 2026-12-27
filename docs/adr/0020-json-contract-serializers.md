# 0020. The JSON contract: plain Ruby serializers in camelCase

- **Status:** Accepted
- **Date:** 2026-12-26
- **Deciders:** Pedro Barbosa

## Context

The React app already has TypeScript types for everything it shows (`Person`, `MeetupEvent`, `ChatMessage`…), in camelCase. The API has to answer in a shape the app can use with as little translation as possible, without leaking private fields.

Options considered:

1. `render json: record` (Rails' default `as_json`): every column, including `password_digest`.
2. **Jbuilder** templates in `app/views`.
3. **Plain Ruby serializers**: one small class per resource that returns a Hash.

## Decision

Option 3, in `app/serializers/`:

- **Explicit allow-list:** only the fields written in the serializer leave the API.
- **camelCase keys** that mirror the web app's types (`unreadCount`, `joinedByMe`, `coordinates: [lng, lat]`), so Phase 4d swaps the data source, not the screens.
- **"…ByMe" fields** (`helpfulByMe`, `joinedByMe`, `savedByMe`, `done`) come from sets of ids the controller loads once per request and passes in, so a page costs a fixed number of queries (no N+1). The chat list goes further: one grouped `COUNT` for every unread badge and one Postgres `DISTINCT ON` for every last message, with a test that 1 and 10 chats cost the same.
- **Timestamps as ISO 8601** (`createdAt`, `sentAt`, `startsAt`); the app turns them into "18m" or "Sat 10:00" while rendering, as it already does (ADR 0014).
- **Requests** may use camelCase too: `ApplicationController` converts param keys to snake_case once.

## Consequences

- Good: one place per resource defines what the app receives, easy to read next to the TypeScript type and to test.
- Good: no new DSL or gem; faster than templates on lists.
- Cost: the contract is kept in sync by hand and by tests, not by generated types. If it starts drifting we can add an OpenAPI description or generate TypeScript types from it.
