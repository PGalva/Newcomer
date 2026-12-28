import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiPost } from '@/lib/api'
import { dealLook, type DealCategory } from '@/lib/look'
import { patchCache, patchItem } from './optimistic'

/* Deals shared by neighbours in my city (GET /deals). Read by Deals and the Profile's Saved tab. */
export type DealDto = {
  id: string
  category: DealCategory
  name: string
  mark: string
  offer: string
  detail: string
  place: string
  when: string
  sharedBy: { name: string; avatar: string | null } | null
  confirmations: number
  checked: string | null
  savedByMe: boolean
}

export type Deal = Omit<DealDto, 'sharedBy' | 'checked'> &
  ReturnType<typeof dealLook> & { sharedBy: { name: string; avatar?: string }; checked: string }

export const dealsKey = ['deals'] as const

function toDeal(d: DealDto): Deal {
  return {
    ...d,
    ...dealLook(d.category),
    // The card expects strings and optional fields, never null
    sharedBy: { name: d.sharedBy?.name ?? 'A neighbour', avatar: d.sharedBy?.avatar ?? undefined },
    checked: d.checked ?? '',
  }
}

export function useDeals() {
  return useQuery({
    queryKey: dealsKey,
    queryFn: () => apiGet<DealDto[]>('/deals'),
    select: (dtos) => dtos.map(toDeal),
  })
}

/** The heart. Optimistic, like the checklist. */
export function useToggleSave() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, save }: { id: string; save: boolean }) =>
      save ? apiPost<DealDto>(`/deals/${id}/save`) : apiDelete<DealDto>(`/deals/${id}/save`),
    onMutate: async ({ id, save }) => ({
      rollback: await patchCache(queryClient, dealsKey, patchItem<DealDto>(id, (d) => ({ ...d, savedByMe: save }))),
    }),
    onError: (_error, _vars, context) => context?.rollback(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: dealsKey }),
  })
}
