import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api'
import type { ArrivalId, City } from '@/mocks/onboarding'

/*
 * Who is signed in (ADR 0019, ADR 0022). The browser holds an httpOnly
 * session cookie that JavaScript can't read, so the app asks the API:
 * GET /me answers the user, or 401 when signed out.
 */
export type Person = {
  id: number
  handle: string
  name: string
  avatar: string | null
  residency: string | null
  badge: { label: string; tone: string } | null
}

export type Me = Person & {
  email: string
  city: City | null
  arrival: ArrivalId | null
  country: string | null
  bio: string | null
  neighbourhoods: string[]
  interests: string[]
  questionsCount: number
  answersCount: number
}

export const meKey = ['me'] as const

/** The signed-in user, or null when signed out. undefined while loading. */
export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: async () => {
      try {
        return await apiGet<Me>('/me')
      } catch (error) {
        // Signed out isn't an error state for the app: it's "no user"
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
  })
}

export function useSignIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (credentials: { emailAddress: string; password: string }) => apiPost<Me>('/session', credentials),
    // The answer IS the new /me: put it in the cache instead of refetching
    onSuccess: (me) => queryClient.setQueryData(meKey, me),
  })
}

export function useSignUp() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (user: { name: string; emailAddress: string; password: string }) => apiPost<Me>('/users', { user }),
    onSuccess: (me) => queryClient.setQueryData(meKey, me),
  })
}

export function useSignOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiDelete<void>('/session'),
    // Forget everything cached for this user, then mark "signed out"
    onSettled: () => {
      queryClient.clear()
      queryClient.setQueryData(meKey, null)
    },
  })
}

export function useUpdateMe() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (changes: Partial<{ name: string; bio: string; country: string; arrival: ArrivalId | null; city: string }>) =>
      apiPatch<Me>('/me', { me: changes }),
    onSuccess: (me) => queryClient.setQueryData(meKey, me),
  })
}
