import { createBrowserRouter, Navigate } from 'react-router'
import { AppShell } from '@/layouts/AppShell'
import { RequireAuth } from '@/layouts/RequireAuth'
import { RequireCity } from '@/layouts/RequireCity'
import { TabLayout } from '@/layouts/TabLayout'
import { ChatListScreen } from '@/screens/chat/ChatListScreen'
import { ChatThreadScreen } from '@/screens/chat/ChatThreadScreen'
import { DealsScreen } from '@/screens/deals/DealsScreen'
import { HomeScreen } from '@/screens/home/HomeScreen'
import { QuestionThreadScreen } from '@/screens/home/QuestionThreadScreen'
import { HubScreen } from '@/screens/hub/HubScreen'
import { LocationScreen } from '@/screens/onboarding/LocationScreen'
import { LoginScreen } from '@/screens/onboarding/LoginScreen'
import { SplashScreen } from '@/screens/onboarding/SplashScreen'
import { WelcomeScreen } from '@/screens/onboarding/WelcomeScreen'
import { ProfileScreen } from '@/screens/profile/ProfileScreen'

/*
 * Routes from the handoff (section 2).
 *  AppShell              -> 390px column for everything
 *    splash, welcome, login -> public
 *    RequireAuth         -> "must be signed in" guard (GET /me, ADR 0022)
 *      location          -> pick a city (PATCH /me)
 *      RequireCity       -> "must have a city" guard
 *        TabLayout       -> BottomNav (Hub, Deals, Home, Map, Chat, Profile)
 *        detail screens  -> no nav (question thread, one chat)
 */
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <SplashScreen /> },
      { path: '/welcome', element: <WelcomeScreen /> },
      { path: '/login', element: <LoginScreen /> },
      {
        element: <RequireAuth />,
        children: [
          { path: '/onboarding/location', element: <LocationScreen /> },
          {
            element: <RequireCity />,
            children: [
              {
                element: <TabLayout />,
                children: [
                  { path: '/hub', element: <HubScreen /> },
                  { path: '/hub/deals', element: <DealsScreen /> },
                  { path: '/home', element: <HomeScreen /> },
                  {
                    path: '/home/meetups',
                    // Code splitting: the map library (~270 KB gzipped) is downloaded only
                    // when someone opens this screen, not on the splash.
                    lazy: () => import('@/screens/meetups/MeetupsScreen').then((m) => ({ Component: m.MeetupsScreen })),
                  },
                  { path: '/chat', element: <ChatListScreen /> },
                  { path: '/profile', element: <ProfileScreen /> },
                ],
              },
              // :id is a URL parameter, read with useParams() in the screen
              { path: '/home/questions/:id', element: <QuestionThreadScreen /> },
              // Groups, DMs and meetup chats share one screen; the id says which
              { path: '/chat/:id', element: <ChatThreadScreen /> },
            ],
          },
        ],
      },
      // Unknown URL: back to the start instead of a blank page
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
