import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { queryClient } from '@/api/queryClient'
import { ChatProvider } from '@/context/ChatContext'
import { CommunityProvider } from '@/context/CommunityContext'
import { router } from '@/router'
import './index.css'

/*
 * QueryClientProvider holds the cache for everything that comes from the API
 * (ADR 0022). It sits outermost, so any provider or screen can call useMe().
 *
 * The two providers left are local "drawers" (ADR 0013, 0014): Q&A and chat
 * still use mock data and localStorage until Phase 4d-3. Onboarding (4d-1),
 * the checklist, deals and meetups (4d-2) already read the API.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <CommunityProvider>
        <ChatProvider>
          <RouterProvider router={router} />
        </ChatProvider>
      </CommunityProvider>
      {/* Floating panel (bottom corner) that shows the cache live. Dev only: removed from production builds. */}
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
    </QueryClientProvider>
  </StrictMode>,
)
