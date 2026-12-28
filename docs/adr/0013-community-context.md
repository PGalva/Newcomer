# 0013. Community state (questions, answers, helpful) in its own context

- **Status:** Superseded by [0022](0022-server-state-tanstack-query.md) in Phase 4d (the data now comes from the API; the "store the fact, derive the rest" idea stays)
- **Date:** 2026-12-23
- **Deciders:** Pedro Barbosa

## Context

Questions and answers are read by the Home feed, the question thread, and (Phase 3c-2) the Profile's "Questions" tab and stats. Users can post questions, answer and mark answers as helpful, and those changes must appear everywhere and survive a reload.

## Decision

Apply ADR 0011's rule ("state lives at the closest common ancestor of its readers; one context per concern"): a fourth provider, `CommunityProvider`, persisted in localStorage.

- It sits inside `OnboardingProvider` because new posts use the user's name.
- Nested data is updated immutably (`questions.map → {...q, answers: q.answers.map(...)}`).
- The top answer and the thread's sort order are **derived**, never stored.
- Rafael's Lighthouse Park invite is a question with an `eventId`; joining it from the feed uses SavedContext's joined events, so the map shows "Joined" too.

## Consequences

- Good: Home, thread and Profile can't disagree about counts.
- Cost: seed data lives in localStorage after the first visit; changing mocks requires clearing storage (DevTools → Application) until the back end replaces it.
