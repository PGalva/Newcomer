import { createBrowserRouter, Navigate } from 'react-router'
import { AppShell } from '@/layouts/AppShell'
import { TabLayout } from '@/layouts/TabLayout'
import { ComingSoonScreen } from '@/screens/ComingSoonScreen'
import { DealsScreen } from '@/screens/deals/DealsScreen'
import { HubScreen } from '@/screens/hub/HubScreen'
import { LocationScreen } from '@/screens/onboarding/LocationScreen'
import { LoginScreen } from '@/screens/onboarding/LoginScreen'
import { SplashScreen } from '@/screens/onboarding/SplashScreen'
import { WelcomeScreen } from '@/screens/onboarding/WelcomeScreen'

/*
 * Routes from the handoff (section 2).
 *  AppShell        -> 390px column for everything
 *    onboarding    -> full-screen, no nav
 *    TabLayout     -> BottomNav + "must have a city" guard
 */
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <SplashScreen /> },
      { path: '/welcome', element: <WelcomeScreen /> },
      { path: '/login', element: <LoginScreen /> },
      { path: '/onboarding/location', element: <LocationScreen /> },
      {
        element: <TabLayout />,
        children: [
          { path: '/hub', element: <HubScreen /> },
          { path: '/hub/deals', element: <DealsScreen /> },
          { path: '/home', element: <ComingSoonScreen title="Home" phase="Phase 3c" /> },
          { path: '/chat', element: <ComingSoonScreen title="Chat" phase="Phase 3c" /> },
          { path: '/profile', element: <ComingSoonScreen title="Profile" phase="Phase 3c" /> },
        ],
      },
      // Unknown URL: back to the start instead of a blank page
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
