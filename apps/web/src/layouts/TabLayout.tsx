import { Outlet } from 'react-router'
import { BottomNav } from '@/components/ui/BottomNav'

/*
 * Layout for every screen with the BottomNav (Hub, Deals, Home, Chat, Profile).
 *
 * - The "must have a city" guard now lives one level up, in RequireCity.
 * - The nav is fixed to the viewport, but kept inside the 390px column on
 *   desktop. Positioning is the layout's job, not BottomNav's (see 2a).
 * - Each screen adds pb-[110px] itself (keeps the last card above the nav)
 *   so the padding takes that screen's background, not the page color.
 */
export function TabLayout() {
  return (
    <>
      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>
      <div className="fixed inset-x-0 bottom-5 z-20 mx-auto flex w-full max-w-[390px] justify-center px-4">
        <BottomNav />
      </div>
    </>
  )
}
