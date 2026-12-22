import { Navigate, Outlet } from 'react-router'
import { BottomNav } from '@/components/ui/BottomNav'
import { useOnboarding } from '@/context/OnboardingContext'

/*
 * Layout for every screen with the BottomNav (Hub, Deals, Home, Chat, Profile).
 *
 * - Route guard in ONE place: without a city, any tab screen sends the user
 *   back to onboarding (it used to live inside HubScreen).
 * - The nav is fixed to the viewport, but kept inside the 390px column on
 *   desktop. Positioning is the layout's job, not BottomNav's (see 2a).
 * - pb-[110px] on the page keeps the last card above the floating nav.
 */
export function TabLayout() {
  const { city } = useOnboarding()
  if (!city) return <Navigate to="/onboarding/location" replace />

  return (
    <>
      <div className="flex flex-1 flex-col pb-[110px]">
        <Outlet />
      </div>
      <div className="fixed inset-x-0 bottom-5 z-20 mx-auto flex w-full max-w-[390px] justify-center px-4">
        <BottomNav />
      </div>
    </>
  )
}
