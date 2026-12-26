# 0018. Data model: store facts, derive results

- **Status:** Accepted
- **Date:** 2026-12-26
- **Deciders:** Pedro Barbosa

## Context

Phase 4b turns the web app's mocks and contexts into PostgreSQL tables. Three choices shape everything else:

1. How to know how many messages each person hasn't read in each conversation.
2. How to store "Helpful" on answers.
3. Whether deals and the checklist come now or later.

## Decision

**Principle: store the fact, derive the result.** "Allora read this chat at 10:07" and "Pedro marked this answer helpful" are facts. The unread badge and the helpful total are results that can always be recomputed (and cached) from them. It's the same rule as derived state in React (ADR 0014, ADR 0015).

1. **`memberships.last_read_at`**, not `unread_count`. Unread = messages from others with `created_at > last_read_at`, a `COUNT` on the `(conversation_id, created_at)` index. Sending a message is one `INSERT`; opening a chat is one `UPDATE`. A counter would need `+1` on every other member's row for every message (511 updates in BrasaNada) and can drift out of sync.
2. **`answer_votes (user_id, answer_id)` with a unique index**, not a bare counter. The database refuses a second vote even if the API has a bug; undoing is deleting the row; the screen can ask "did I vote?". `answers.answer_votes_count` is a Rails `counter_cache`, so reading totals stays one column.
3. **Everything in 4b.** Deals and the checklist follow the same join-table pattern, and the seed can reproduce every mock, so Phase 4d can switch each screen to the API with real data behind it.

```mermaid
erDiagram
  CITIES ||--o{ USERS : "lives in"
  CITIES ||--o{ EVENTS : hosts
  CITIES ||--o{ DEALS : has
  USERS ||--o{ QUESTIONS : asks
  QUESTIONS ||--o{ ANSWERS : has
  USERS ||--o{ ANSWERS : writes
  USERS ||--o{ ANSWER_VOTES : casts
  ANSWERS ||--o{ ANSWER_VOTES : receives
  USERS ||--o{ EVENT_JOINS : joins
  EVENTS ||--o{ EVENT_JOINS : has
  USERS ||--o{ MEMBERSHIPS : "is in"
  CONVERSATIONS ||--o{ MEMBERSHIPS : has
  CONVERSATIONS ||--o{ MESSAGES : contains
  USERS ||--o{ MESSAGES : sends
  EVENTS |o--o{ CONVERSATIONS : "meetup chat"
  USERS ||--o{ SAVED_DEALS : saves
  DEALS ||--o{ SAVED_DEALS : "saved in"
  USERS ||--o{ CHECKLIST_COMPLETIONS : completes
  CHECKLIST_STEPS ||--o{ CHECKLIST_COMPLETIONS : "done in"
```

Other conventions:

- **Join tables** (`event_joins`, `memberships`, `answer_votes`, `saved_deals`, `checklist_completions`) each have a unique index on the pair, enforced by the database and mirrored by a model validation.
- **The TypeScript union `text | meetup`** becomes `messages.kind` plus fields required for one kind only (`body` for text, `event_id` for meetup), checked in the model.
- **Enums are strings** (`kind: "dm"`), readable in SQL and safe to reorder. `Conversation` uses `prefix: true` because a value named `group` would clash with ActiveRecord's `GROUP BY`.
- **Presentation stays in the web app:** colours, icons and illustrations of checklist steps and categories are keyed by slug in the front, not stored.
- **Seeded counters:** `going_count`, `members_count` and `answer_votes_count` start at the figures the screens show (512 members, 18 going), because those crowds aren't real users here. `counter_cache` keeps them moving from there. Recomputing them from rows (`reset_counters`) would bring them down to the seeded people only.
- **Coordinates** are `decimal(9,6)`, not floats, so pins don't drift through rounding.

## Consequences

- Good: the numbers on screen can't drift from the rows behind them; each rule (one vote, one join) is guaranteed by the database.
- Good: one seed reproduces the whole app; it's idempotent and computes meetup dates from "next Saturday", so the demo never goes stale.
- Cost: unread counts are a query per conversation. With an index this is cheap; if the chat list grows large we can batch it into one grouped query or cache it.
- Cost: seeded counter values are demo data, not counts of real rows (documented in `db/seeds.rb`).
