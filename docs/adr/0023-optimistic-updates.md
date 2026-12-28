# 0023. Optimistic updates for toggles, and one id per content item

- **Status:** Accepted
- **Date:** 2026-12-28
- **Deciders:** Pedro Barbosa

## Context

Phase 4d-2 moves the Survival Hub checklist, Deals and Meetups to the API. All three have a toggle that people tap often: tick a step, save a deal (the heart), "I'm in" for a meetup. A request takes from tens of milliseconds on Wi-Fi to seconds on a bus. If the screen waits for the answer, every tap feels broken.

Joining a meetup also shows on four screens: the map, the meetup question on Home, the meetup card and header in Chat, and the Profile's Saved tab. Until now they read `SavedContext` and mock events with ids like `walk`; the API addressed events by database number (`12`).

Options considered for the toggles:

1. **Wait for the server** (disable the button, show a spinner, update on success). Always correct, always slow.
2. **Optimistic update:** change the cache before the request, put it back if the request fails, then refetch so the server has the last word.

## Decision

Option 2, written once in `api/optimistic.ts`:

```
tap ─► patchCache() ─► screen updates ─► request ─┬─ ok    ─► invalidate → refetch
                                                  └─ error ─► rollback() ─► refetch
```

- **`onMutate`** cancels refetches in flight (they could land after the patch and undo it), saves what was cached and patches it. **`onError`** restores the saved copy. **`onSettled`** invalidates the key so the server's answer replaces our guess.
- **Patch the whole key family.** Meetups use one prefix: `['events', 'list', { joined }]` and `['events', 'detail', slug]`. `setQueriesData({ queryKey: ['events'] })` reaches all of them, so a join on the map shows on Home, in Chat and on the Profile in the same frame.
- **The cache keeps the server's shape** (`joinedByMe`, `savedByMe`, `done`); `select` derives what screens need (state of each row, next step, "Sat 10:00", colours). Patches touch facts only.
- **The toggles are safe to retry:** POST and DELETE are idempotent (ADR 0021), so a double tap or a retried request can't double-count.
- **Errors are told where they matter:** the Hub, which already has a toast, says "Couldn't save that"; elsewhere the control flipping back is the signal (to revisit with a shared toast).

**One id per content item:** events get a `slug` (`walk`), like deals and checklist steps. `Event#to_param` returns it, so routes read `/events/walk/join` and the web app, its mocks and the API use the same id. Existing rows get a placeholder slug in the migration; `db:seed` sets the real one.

**Times are Vancouver time:** `config.time_zone = "America/Vancouver"` on the API, and the web app formats meetup times with `timeZone: 'America/Vancouver'`. A newcomer still in São Paulo sees the time they will actually show up.

## Consequences

- Taps feel instant; the screen can briefly show something the server then refuses (rolled back within one request).
- Each toggle hook has the same three callbacks; the helper keeps them short, and they are worth reading once in `api/checklist.ts`.
- `SavedContext`, `ChecklistContext` and the checklist, deals and events mocks are gone. Two contexts remain (Q&A and Chat) until Phase 4d-3.
- `GET /events/:slug` and `GET /events?joined=true` were added for the single cards and the Profile.
- Existing databases need `bin/rails db:migrate` and `bin/rails db:seed` (or `db:seed:replant`).
