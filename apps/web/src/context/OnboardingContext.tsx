import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cities, type ArrivalId, type City } from '@/mocks/onboarding'

/*
 * Onboarding context: who the user is and where they're settling in.
 * See ADR 0010.
 *
 * Why Context: the city is read by many screens (Hub, Home, the LocationPill
 * in every header). Passing it down as props through every layer
 * ("prop drilling") would touch components that don't care about it.
 * Context lets any component below the Provider read it directly.
 */
type OnboardingState = {
  name: string | null
  cityId: string | null
  arrival: ArrivalId | null
}

type OnboardingContextValue = OnboardingState & {
  /** The full city object, derived from cityId */
  city: City | null
  setName: (name: string) => void
  completeLocation: (cityId: string, arrival: ArrivalId | null) => void
  reset: () => void
}

const empty: OnboardingState = { name: null, cityId: null, arrival: null }

// `undefined` default: lets the hook detect a component rendered outside the Provider
const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined)

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useLocalStorage<OnboardingState>('nc.onboarding', empty)

  // useMemo: build the value object only when state changes. Without it, every
  // render of the Provider would create a new object and re-render all readers.
  const value = useMemo<OnboardingContextValue>(
    () => ({
      ...state,
      city: cities.find((c) => c.id === state.cityId) ?? null,
      setName: (name) => setState((s) => ({ ...s, name })),
      completeLocation: (cityId, arrival) => setState((s) => ({ ...s, cityId, arrival })),
      reset: () => setState(empty),
    }),
    [state, setState],
  )

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>
}

/** Read the onboarding state from any component below <OnboardingProvider> */
export function useOnboarding() {
  const ctx = useContext(OnboardingContext)
  if (!ctx) throw new Error('useOnboarding must be used inside <OnboardingProvider>')
  return ctx
}
