import { useQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/api'
import type { City } from '@/mocks/onboarding'

/** Cities for onboarding. Public: works before sign-in. Same shape as the old mock. */
export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    queryFn: () => apiGet<City[]>('/cities'),
    staleTime: Infinity, // cities don't change during a visit
  })
}
