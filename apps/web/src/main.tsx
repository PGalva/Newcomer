import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { queryClient } from '@/api/queryClient'
import { ChatProvider } from '@/context/ChatContext'
import { ChecklistProvider } from '@/context/ChecklistContext'
import { CommunityProvider } from '@/context/CommunityContext'
import { OnboardingProvider } from '@/context/OnboardingContext'
import { SavedProvider } from '@/context/SavedContext'
import { router } from '@/router'
import './index.css'

/*
 * QueryClientProvider holds the cache for everything that comes from the API
 * (ADR 0022). It sits outermost, so any provider or screen can use it.
 * The other providers are the local "drawers" (ADR 0010, 0011): each moves
 * to the API in Phases 4d-1 to 4d-3.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <OnboardingProvider>
        <ChecklistProvider>
          <SavedProvider>
            <CommunityProvider>
              <ChatProvider>
                <RouterProvider router={router} />
              </ChatProvider>
            </CommunityProvider>
          </SavedProvider>
        </ChecklistProvider>
      </OnboardingProvider>
      {/* Floating panel that shows the cache live. Dev only: removed from production builds. */}
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
    </QueryClientProvider>
  </StrictMode>,
)
