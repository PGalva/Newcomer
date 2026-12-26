import { Navigate, Outlet } from 'react-router'
import { useOnboarding } from '@/context/OnboardingContext'

/*
 * Guard for every screen after onboarding, with or without the BottomNav
 * (tab screens AND detail screens like the question thread).
 * Moved out of TabLayout once a detail route needed the same rule.
 */
export function RequireCity() {
  const { city } = useOnboarding()
  if (!city) return <Navigate to="/onboarding/location" replace />
  return <Outlet />
}
