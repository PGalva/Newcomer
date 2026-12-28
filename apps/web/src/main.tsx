import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { queryClient } from '@/api/queryClient'
import { router } from '@/router'
import './index.css'

/*
 * QueryClientProvider holds the cache for everything that comes from the API
 * (ADR 0022). It sits outermost, so any provider or screen can call useMe().
 *
 * No other provider: since Phase 4d-3 every screen reads the API through
 * this cache. The old localStorage "drawers" (ADR 0010–0014) are gone.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {/* Floating panel (bottom corner) that shows the cache live. Dev only: removed from production builds. */}
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
    </QueryClientProvider>
  </StrictMode>,
)
