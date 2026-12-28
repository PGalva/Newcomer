# 0022. Server state with TanStack Query

- **Status:** Accepted
- **Date:** 2026-12-28
- **Deciders:** Pedro Barbosa

## Context

The API is complete (Phases 4a–4c). The web app still keeps everything in five React contexts backed by `localStorage` (ADR 0010, 0011, 0013, 0014). Phase 4d moves each screen to the API.

Data from a server behaves differently from data the app owns: it can be loading, can fail, can go stale while you look at it, is shared by several screens, and a change (join a meetup) must be reflected everywhere and reconciled with what the server says.

Options considered:

1. **Keep the contexts, replace `localStorage` with `fetch` in `useEffect`.** No new dependency, but loading/error flags, caching, de-duplication, retries, refetch-on-focus and optimistic updates would be written by hand in each context.
2. **TanStack Query**, a library made for server state.

## Decision

Option 2.

- **One cache** (`QueryClientProvider` in `main.tsx`, configured in `api/queryClient.ts`). Each answer lives under a key (`['me']`, `['cities']`); any component that asks for the same key gets the cached copy and shares the same request.
- **Queries** read (`useMe`, `useCities`); **mutations** write (`useSignIn`, `useUpdateMe`). A mutation that returns the new state puts it straight into the cache (`setQueryData`) instead of refetching.
- **Defaults:** fresh for 30 s; retry network errors and 5xx, never 4xx (a 401 or 404 won't fix itself).
- **"Signed out" is data, not an error:** `useMe()` turns a 401 into `null`. `RequireAuth` shows a loading screen while it's pending, Login when it's `null`, and a retry screen on real errors.
- **Hooks live in `src/api/`** by domain (`session.ts`, `cities.ts`, then `checklist.ts`, `events.ts`…), on top of `lib/api.ts`.
- **Mocks stay only in Storybook.** Screens read the API; stories keep showing components without a server.

**Migration in three steps**, by domain, so each PR stays reviewable:

| Phase | Moves to the API |
|---|---|
| 4d-1 | Identity: sign in/up/out, `/me`, Location (city + arrival) |
| 4d-2 | Survival Hub checklist, Deals, Meetups map |
| 4d-3 | Home and question threads, Chat, Profile; remove the old contexts and `localStorage` |

`useOnboarding()` kept its shape and now adapts `/me`, so screens that only show the name or the city didn't change in 4d-1.

## Consequences

- Good: loading and error states come with every query; double requests are de-duplicated; data refreshes when you come back to the tab.
- Good: optimistic updates for the toggles (4d-2/4d-3) have a standard pattern (`onMutate` → rollback `onError` → `invalidateQueries`), and the API's idempotent toggles (ADR 0021) make retries safe.
- Cost: one dependency (~13 KB gzipped) and its vocabulary (query key, stale time, invalidation).
- Cost, temporary: until 4d-3, some screens read the API and others the old mocks. Sign in as the demo user (`allora@newcomer.test`) to see consistent data.
