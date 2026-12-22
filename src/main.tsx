import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { OnboardingProvider } from '@/context/OnboardingContext'
import { router } from '@/router'
import './index.css'

/*
 * Provider order matters: everything inside <OnboardingProvider> can call
 * useOnboarding(), including every screen the router renders.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OnboardingProvider>
      <RouterProvider router={router} />
    </OnboardingProvider>
  </StrictMode>,
)
