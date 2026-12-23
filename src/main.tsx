import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { ChecklistProvider } from '@/context/ChecklistContext'
import { CommunityProvider } from '@/context/CommunityContext'
import { OnboardingProvider } from '@/context/OnboardingContext'
import { SavedProvider } from '@/context/SavedContext'
import { router } from '@/router'
import './index.css'

/*
 * Each provider is an independent "drawer" (ADR 0010, ADR 0011). Every screen
 * the router renders sits inside all three, so it can read any of them. CommunityProvider sits inside
 * OnboardingProvider because it reads the user's name.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OnboardingProvider>
      <ChecklistProvider>
        <SavedProvider>
          <CommunityProvider>
            <RouterProvider router={router} />
          </CommunityProvider>
        </SavedProvider>
      </ChecklistProvider>
    </OnboardingProvider>
  </StrictMode>,
)
