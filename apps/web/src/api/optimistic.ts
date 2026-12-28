import type { QueryClient, QueryKey } from '@tanstack/react-query'

/*
 * Optimistic update (ADR 0023): change the cache NOW, before the server
 * answers, so a tap feels instant. Returns a function that puts every
 * touched entry back, for when the server says no.
 *
 *   tap ─► patch cache ─► screen updates ─► request ─┬─ ok    ─► refetch (server has the last word)
 *                                                    └─ error ─► rollback() ─► refetch
 *
 * It patches every cached query under `queryKey` (['events'] also matches
 * ['events', 'list', …] and ['events', 'detail', 'walk']), so a meetup joined
 * on the map is joined on Home, in Chat and on the Profile at the same time.
 */
export async function patchCache(queryClient: QueryClient, queryKey: QueryKey, update: (old: unknown) => unknown) {
  // A refetch already in flight could land after our patch and undo it: stop it
  await queryClient.cancelQueries({ queryKey })
  const previous = queryClient.getQueriesData({ queryKey })
  queryClient.setQueriesData({ queryKey }, (old: unknown) => (old === undefined ? old : update(old)))
  return () => previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
}

/** Apply `change` to the item with this id, whether the cache holds a list or one item */
export function patchItem<T extends { id: string }>(id: string, change: (item: T) => T) {
  return (old: unknown) => {
    if (Array.isArray(old)) return (old as T[]).map((item) => (item.id === id ? change(item) : item))
    const one = old as T
    return one.id === id ? change(one) : one
  }
}
