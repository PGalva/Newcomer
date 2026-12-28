# 0010. Onboarding state in React Context, persisted in localStorage

- **Status:** Superseded by [0022](0022-server-state-tanstack-query.md) in Phase 4d (the data now comes from the API; the "store the fact, derive the rest" idea stays)
- **Date:** 2026-12-22
- **Deciders:** Pedro Barbosa

## Context

The onboarding collects the user's name, the city they're settling in and when they arrived. These values are read far from where they're set: the Hub CTA ("Continue to West Vancouver"), the LocationPill in every header, the Home greeting ("Hi Allora"). They must survive a page reload, and there's no back end yet.

## Options considered

1. **URL query params** (`/hub?city=west-vancouver`) — shareable and stateless, but every link must carry the params, URLs get noisy, and the name doesn't belong in a URL.
2. **React Context + localStorage** — a provider at the top of the tree; any screen reads it with a hook; a custom hook mirrors it into localStorage.
3. **State library (Zustand, Redux)** — powerful, but a dependency to store three values.

## Decision

**Option 2**, chosen by Pedro because "it focuses on each user, with a saved locality context". Implementation:

- `useLocalStorage(key, initial)`: a custom hook = `useState` with a lazy initializer that reads storage once, and a `useEffect` that writes on change.
- `OnboardingProvider` wraps the router in `main.tsx`; `useOnboarding()` reads it and throws if used outside the provider.
- Only IDs are stored (`cityId`); the full `city` object is derived from the mock list, so renaming a city never leaves stale data in storage.
- Screens keep **draft** choices in local state and **commit** to context on an explicit action (Location → Continue).

## Consequences

- Good: no prop drilling; screens that don't need the city never see it.
- Good: Phase 4 / back end can replace the provider's internals (API, auth) without touching screens, because they only use `useOnboarding()`.
- Cost: every consumer re-renders when any onboarding field changes. Fine for three fields; revisit (split contexts or a store) if the global state grows.
- Cost: localStorage is per browser and unencrypted. It holds nothing sensitive (no phone or email are stored).
