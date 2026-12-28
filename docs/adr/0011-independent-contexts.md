# 0011. One context per concern: Checklist and Saved next to Onboarding

- **Status:** Superseded by [0022](0022-server-state-tanstack-query.md) in Phase 4d (the data now comes from the API; the "store the fact, derive the rest" idea stays)
- **Date:** 2026-12-22
- **Deciders:** Pedro Barbosa

## Context

Phase 3b adds state that outlives a single screen:

- **Checklist progress** (which of the 7 essentials are done): read by the Hub's ProgressCard, Next step card and StepRows, and later by the Profile ("3 of 7 essentials").
- **Saved deals** and **joined events**: read by Deals, the Map sheet and the Profile "Saved" tab.

## Options considered

1. **`useState` inside each screen** — simplest, but progress resets when leaving the Hub, and the Profile can't read it.
2. **A separate Context per concern, persisted like the onboarding one** — `ChecklistContext`, `SavedContext`.
3. **Add everything to `OnboardingContext`** — no new files, but unrelated data in one object.

## Decision

**Option 2**, chosen by Pedro: "it has to be more independent".

The reasoning in code terms:

- **State lives at the closest common ancestor of its readers.** Hub and Profile both read progress, and the only ancestor they share is above the router, so it's a Provider in `main.tsx`.
- **A context re-renders all of its readers when its value changes.** One big context would re-render the LocationPill every time a step is ticked. Separate contexts mean a change only reaches the components that read it ("drawers": opening one doesn't disturb the others).
- **Things that change for different reasons live apart.** Onboarding data changes once; progress and saves change on every tap.
- **Store the fact, derive the rest.** ChecklistContext stores only `done`; each row's state, the count and the next step are derived once inside the provider, so two screens can't disagree.
- **The hook is the contract.** Screens call `useChecklist()` / `useSaved()` and never touch localStorage, so the back end can replace the storage later without screen changes.

## Consequences

- Good: ticking a step re-renders only checklist readers (visible with React DevTools → "Highlight updates").
- Good: each provider is small and testable on its own.
- Cost: three nested providers in `main.tsx`. If this grows past ~5, consider a small `AppProviders` component or a store library.
