import { Outlet } from 'react-router'

/*
 * Root layout for every route. The design is mobile-first at 390px, so on
 * a desktop browser the app is centered in a phone-width column.
 * <Outlet /> is where React Router renders the matched child route.
 */
export function AppShell() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[390px] flex-col bg-page">
      <Outlet />
    </div>
  )
}
