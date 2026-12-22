import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'

/*
 * Saved things "drawer" (ADR 0011): deals the user saved and, in Phase 3c,
 * events they joined. Stored as arrays of ids (JSON can't store a Set).
 */
type SavedValue = {
  savedDeals: string[]
  isDealSaved: (id: string) => boolean
  toggleDeal: (id: string) => void
  joinedEvents: string[]
  isEventJoined: (id: string) => boolean
  toggleEvent: (id: string) => void
}

const SavedContext = createContext<SavedValue | undefined>(undefined)

/** Returns a new array with `id` added or removed. Never mutates `list`. */
function toggleId(list: string[], id: string) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export function SavedProvider({ children }: { children: ReactNode }) {
  // Handoff: the market deal starts saved, the seawall walk starts joined
  const [savedDeals, setSavedDeals] = useLocalStorage<string[]>('nc.savedDeals', ['market'])
  const [joinedEvents, setJoinedEvents] = useLocalStorage<string[]>('nc.joinedEvents', ['walk'])

  const value = useMemo<SavedValue>(
    () => ({
      savedDeals,
      isDealSaved: (id) => savedDeals.includes(id),
      toggleDeal: (id) => setSavedDeals((list) => toggleId(list, id)),
      joinedEvents,
      isEventJoined: (id) => joinedEvents.includes(id),
      toggleEvent: (id) => setJoinedEvents((list) => toggleId(list, id)),
    }),
    [savedDeals, setSavedDeals, joinedEvents, setJoinedEvents],
  )

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
}

export function useSaved() {
  const ctx = useContext(SavedContext)
  if (!ctx) throw new Error('useSaved must be used inside <SavedProvider>')
  return ctx
}
