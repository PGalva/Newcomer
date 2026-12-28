import { Navigate, Outlet, useLocation } from 'react-router'
import { useLiveChat } from '@/api/realtime'
import { useMe } from '@/api/session'
import { ErrorScreen, LoadingScreen } from '@/screens/StatusScreen'

/*
 * Guard for every screen that needs a signed-in user (ADR 0022).
 *
 * useMe() has three answers, and each gets its own screen:
 *   pending -> loading (we don't know yet: don't flash the login screen)
 *   null    -> signed out: go to Login, remembering where you were going
 *   a user  -> render the child route (<Outlet />)
 * A network or server error gets a retry button instead of a redirect.
 *
 * Signed-in screens also share one live-chat socket (ADR 0024), opened here
 * so it stays connected while you move between tabs.
 */
export function RequireAuth() {
  const location = useLocation()
  const { data: me, isPending, isError, refetch } = useMe()
  useLiveChat() // hooks before any early return; it waits for `me` by itself

  if (isPending) return <LoadingScreen />
  if (isError) return <ErrorScreen onRetry={() => refetch()} />
  if (!me) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
