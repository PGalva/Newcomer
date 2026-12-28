import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ChipTone } from '@/components/ui/Chip'
import { apiDelete, apiGet, apiPost } from '@/lib/api'
import { eventLook, formatWhen, type EventCategory } from '@/lib/look'
import { patchCache, patchItem } from './optimistic'
import type { Person } from './session'

/*
 * Meetups. One family of query keys, so one join updates every screen:
 *
 *   ['events']                              everything below
 *   ├─ ['events', 'list', { joined: false }] the map, my city      (Meetups, Chat's share list)
 *   ├─ ['events', 'list', { joined: true }]  what I joined          (Profile)
 *   └─ ['events', 'detail', 'walk']          one meetup             (Home card, Chat card and header)
 */
export type EventDto = {
  id: string
  cityId: string
  title: string
  startsAt: string
  place: string
  category: EventCategory
  going: number
  free: boolean
  thisWeekend: boolean
  photo: string | null
  host: Person | null
  /** [longitude, latitude]: the order MapLibre expects */
  coordinates: [number, number]
  joinedByMe: boolean
}

export type MeetupEvent = Omit<EventDto, 'photo'> & {
  photo?: string
  /** The map pin shows the host's face */
  hostAvatar?: string
  when: string
  categoryLabel: string
  categoryTone: ChipTone
  joined: boolean
}

export const eventsKey = ['events'] as const

function toMeetup(e: EventDto): MeetupEvent {
  const look = eventLook(e.category)
  return {
    ...e,
    photo: e.photo ?? undefined,
    hostAvatar: e.host?.avatar ?? undefined,
    when: formatWhen(e.startsAt),
    categoryLabel: look.label,
    categoryTone: look.tone,
    joined: e.joinedByMe,
    // The server counts me in `going`; the cards add me back when joined, so they show "others"
    going: e.going - (e.joinedByMe ? 1 : 0),
  }
}

export function useEvents({ joined = false }: { joined?: boolean } = {}) {
  return useQuery({
    queryKey: [...eventsKey, 'list', { joined }],
    queryFn: () => apiGet<EventDto[]>(joined ? '/events?joined=true' : '/events'),
    select: (dtos) => dtos.map(toMeetup),
  })
}

/** One meetup by slug. Shows the copy already in a list right away, then confirms with the server. */
export function useEvent(id: string | undefined) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: [...eventsKey, 'detail', id],
    queryFn: () => apiGet<EventDto>(`/events/${id}`),
    enabled: Boolean(id), // no id (a chat that isn't a meetup): don't ask
    placeholderData: () =>
      queryClient
        .getQueriesData<EventDto[]>({ queryKey: [...eventsKey, 'list'] })
        .flatMap(([, list]) => list ?? [])
        .find((e) => e.id === id),
    select: toMeetup,
  })
}

/** "I'm in" / leave. Optimistic across every cached list and card. */
export function useToggleJoin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, join }: { id: string; join: boolean }) =>
      join ? apiPost<EventDto>(`/events/${id}/join`) : apiDelete<EventDto>(`/events/${id}/join`),
    onMutate: async ({ id, join }) => ({
      rollback: await patchCache(
        queryClient,
        eventsKey,
        patchItem<EventDto>(id, (e) => (e.joinedByMe === join ? e : { ...e, joinedByMe: join, going: e.going + (join ? 1 : -1) })),
      ),
    }),
    onError: (_error, _vars, context) => context?.rollback(),
    // The Profile's "joined" list gains or loses a row: only a refetch knows the full list
    onSettled: () => queryClient.invalidateQueries({ queryKey: eventsKey }),
  })
}
