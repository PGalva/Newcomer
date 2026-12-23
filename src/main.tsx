import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { ChecklistProvider } from '@/context/ChecklistContext'
import { OnboardingProvider } from '@/context/OnboardingContext'
import { SavedProvider } from '@/context/SavedContext'
import { router } from '@/router'
import './index.css'

/*
 * Each provider is an independent "drawer" (ADR 0010, ADR 0011). Every screen
 * the router renders sits inside all three, so it can read any of them.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OnboardingProvider>
      <ChecklistProvider>
        <SavedProvider>
          <RouterProvider router={router} />
        </SavedProvider>
      </ChecklistProvider>
    </OnboardingProvider>
  </StrictMode>,
)
