import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/layouts/AppShell'
import { HubScreen } from '@/screens/hub/HubScreen'
import { LocationScreen } from '@/screens/onboarding/LocationScreen'
import { LoginScreen } from '@/screens/onboarding/LoginScreen'
import { SplashScreen } from '@/screens/onboarding/SplashScreen'
import { WelcomeScreen } from '@/screens/onboarding/WelcomeScreen'

/*
 * Routes from the handoff (section 2). Nested routes share the AppShell
 * layout; each child renders inside its <Outlet />.
 * Later phases add /hub/deals, /home, /chat, /profile here.
 */
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <SplashScreen /> },
      { path: '/welcome', element: <WelcomeScreen /> },
      { path: '/login', element: <LoginScreen /> },
      { path: '/onboarding/location', element: <LocationScreen /> },
      { path: '/hub', element: <HubScreen /> },
    ],
  },
])
