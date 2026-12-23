# 0015. The Profile stores nothing: its numbers and tabs are derived

- **Status:** Accepted
- **Date:** 2026-12-23
- **Deciders:** Pedro Barbosa

## Context

The Profile (Figma 247:686) shows three numbers (Questions 4, Answers 2, Meetups 3) and three tabs (Saved, Groups, Questions). All of that already exists in other contexts: questions and answers in `CommunityContext`, joined meetups and saved deals in `SavedContext`, groups in `ChatContext`.

Options considered:

1. **Copy the Figma numbers** or keep separate counters in a profile context. Fast, but they go out of date the moment the user posts or joins something, and every action would have to remember to update the counter.
2. **Derive them** from the existing contexts while rendering.

## Decision

Option 2. `ProfileScreen` reads the other contexts and filters and counts (`questions.filter(q => q.authorId === 'me').length`, `joinedEvents.length`, …). There is one source of truth per fact.

Details the onboarding doesn't ask for yet (country, bio, neighbourhoods, interests) come from `mocks/profile.ts` until accounts exist.

The open tab lives in the URL (`/profile?tab=groups`, read with `useSearchParams`), so the Chat screen's "See all" can link straight to the Groups tab and a reload keeps it.

## Consequences

- Good: post a question on Home or join a meetup in a chat and the Profile is right, with no extra code.
- Good: in the back-end phase these become API queries (or a `/me/stats` endpoint) without changing what the screen shows.
- Cost: a new user starts with 0 · 0 · 1 instead of Figma's 4 · 2 · 3. That is the honest number.
- Cost: counting on every render is fine for dozens of items; with thousands we'd memoize with `useMemo` or let the server count.
