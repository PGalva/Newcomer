import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api'

/*
 * The cache for everything that comes from the server (ADR 0022).
 *
 * TanStack Query keeps each answer under a key (['me'], ['cities']…). Any
 * screen that asks for the same key gets the cached copy right away, and the
 * library refetches in the background when it may be stale.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Fresh for 30 s: navigating between screens doesn't refetch every time
      staleTime: 30_000,
      // Retry network hiccups and 5xx, but never 4xx: a 401 or 404 won't fix itself
      retry: (failureCount, error) => !(error instanceof ApiError && error.status < 500) && failureCount < 2,
    },
  },
})
