import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { queryClient } from '@/api/queryClient'
import { ChatProvider } from '@/context/ChatContext'
import { ChecklistProvider } from '@/context/ChecklistContext'
import { CommunityProvider } from '@/context/CommunityContext'
import { SavedProvider } from '@/context/SavedContext'
import { router } from '@/router'
import './index.css'

/*
 * QueryClientProvider holds the cache for everything that comes from the API
 * (ADR 0022). It sits outermost, so any provider or screen can call useMe().
 *
 * The other providers are the local "drawers" (ADR 0011, 0013, 0014). They
 * still use mock data and localStorage until Phases 4d-2 and 4d-3 move each
 * domain to the API. Onboarding already moved: it reads /me.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ChecklistProvider>
        <SavedProvider>
          <CommunityProvider>
            <ChatProvider>
              <RouterProvider router={router} />
            </ChatProvider>
          </CommunityProvider>
        </SavedProvider>
      </ChecklistProvider>
      {/* Floating panel (bottom corner) that shows the cache live. Dev only: removed from production builds. */}
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
    </QueryClientProvider>
  </StrictMode>,
)
