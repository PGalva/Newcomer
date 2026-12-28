import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { StepState } from '@/components/ui/StepRow'
import { apiDelete, apiGet, apiPost } from '@/lib/api'
import { stepLook } from '@/lib/look'
import { patchCache, patchItem } from './optimistic'

/*
 * Survival Hub checklist (GET /checklist). The server stores ONE fact per
 * step: done or not, for this user. Everything else (count, next step, each
 * row's state) is derived in `select`, so the Hub can't show numbers that
 * disagree with each other (same rule as ADR 0011, now with the server).
 */
export type ChecklistStepDto = {
  id: string
  title: string
  meta: string
  category: string
  description: string
  source: string
  needs: string[]
  link: string | null
  done: boolean
}

export type Step = ChecklistStepDto & ReturnType<typeof stepLook> & { state: StepState; number: number }

export const checklistKey = ['checklist'] as const

export function useChecklist() {
  return useQuery({
    queryKey: checklistKey,
    queryFn: () => apiGet<ChecklistStepDto[]>('/checklist'),
    // select runs on the cached server data and returns what the screen needs.
    // The cache keeps the server's shape; the look is added on the way out.
    select: (dtos) => {
      const next = dtos.find((s) => !s.done) ?? null
      const steps: Step[] = dtos.map((s, i) => ({
        ...s,
        ...stepLook(s.id),
        number: i + 1,
        state: s.done ? 'done' : s.id === next?.id ? 'next' : 'todo',
      }))
      return {
        steps,
        doneCount: dtos.filter((s) => s.done).length,
        total: dtos.length,
        nextStep: steps.find((s) => s.id === next?.id) ?? null,
      }
    },
  })
}

/** Tick (done: true) or untick a step. Optimistic: the row changes before the server answers. */
export function useToggleStep() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) =>
      done ? apiPost<ChecklistStepDto>(`/checklist/${id}/completion`) : apiDelete<ChecklistStepDto>(`/checklist/${id}/completion`),
    onMutate: async ({ id, done }) => ({
      rollback: await patchCache(queryClient, checklistKey, patchItem<ChecklistStepDto>(id, (s) => ({ ...s, done }))),
    }),
    onError: (_error, _vars, context) => context?.rollback(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: checklistKey }),
  })
}
