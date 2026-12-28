import { Navigate, Outlet } from 'react-router'
import { useOnboarding } from '@/context/OnboardingContext'

/*
 * Guard for every screen after onboarding, with or without the BottomNav.
 * Sits inside RequireAuth, so the user is already loaded: the city comes
 * from the server's /me (ADR 0022).
 */
export function RequireCity() {
  const { city } = useOnboarding()
  if (!city) return <Navigate to="/onboarding/location" replace />
  return <Outlet />
}
