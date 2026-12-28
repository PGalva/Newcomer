import { useMe } from '@/api/session'
import type { ArrivalId, City } from '@/mocks/onboarding'

/*
 * useOnboarding: who the user is and where they're settling in.
 *
 * Phase 4d-1 (ADR 0022): this used to be a Context backed by localStorage
 * (ADR 0010). It's now a thin adapter over the server's /me, cached by
 * TanStack Query. The shape stays the same, so every screen that reads the
 * name or the city keeps working without changes. Writes moved to the API
 * hooks in api/session.ts (sign in, sign up, update /me).
 *
 * No Provider anymore: the QueryClientProvider in main.tsx is the shared
 * store, and any component can call useMe() / useOnboarding().
 */
type Onboarding = {
  name: string | null
  cityId: string | null
  arrival: ArrivalId | null
  city: City | null
}

export function useOnboarding(): Onboarding {
  const { data: me } = useMe()
  return {
    name: me?.name ?? null,
    cityId: me?.city?.id ?? null,
    arrival: me?.arrival ?? null,
    city: me?.city ?? null,
  }
}
