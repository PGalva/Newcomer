import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiPost } from '@/lib/api'
import type { QuestionCategory } from '@/lib/look'
import { patchCache } from './optimistic'
import { meKey, type Person } from './session'

/*
 * Q&A (Home feed, question thread, Profile's Questions tab).
 *
 *   ['questions']
 *   ├─ ['questions', 'list', {}]                    the feed
 *   ├─ ['questions', 'list', { mine: 'asked' }]     Profile
 *   ├─ ['questions', 'list', { mine: 'answered' }]  Profile
 *   └─ ['questions', 'detail', 12]                  one thread, with every answer
 */
export type AnswerDto = {
  id: number
  author: Person
  text: string
  createdAt: string
  helpful: number
  helpfulByMe: boolean
}

export type QuestionDto = {
  id: number
  author: Person
  text: string
  createdAt: string
  category: QuestionCategory
  area: string | null
  /** Flagged by veterans as a likely scam */
  flaggedBy: number | null
  /** A question that is really a meetup invite */
  eventId: string | null
  answersCount: number
  /** In lists: the most helpful answer */
  topAnswer?: AnswerDto | null
  /** In a thread: every answer, most helpful first */
  answers?: AnswerDto[]
}

export const questionsKey = ['questions'] as const
const detailKey = (id: number) => [...questionsKey, 'detail', id] as const

export function useQuestions({ mine }: { mine?: 'asked' | 'answered' } = {}) {
  return useQuery({
    queryKey: [...questionsKey, 'list', mine ? { mine } : {}],
    queryFn: () => apiGet<QuestionDto[]>(mine ? `/questions?mine=${mine}` : '/questions'),
  })
}

/** One thread. Shows the feed's copy (question, no answers yet) while the full thread loads. */
export function useQuestion(id: number) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: detailKey(id),
    queryFn: () => apiGet<QuestionDto>(`/questions/${id}`),
    enabled: Number.isInteger(id),
    placeholderData: () =>
      queryClient
        .getQueriesData<QuestionDto[]>({ queryKey: [...questionsKey, 'list'] })
        .flatMap(([, list]) => list ?? [])
        .find((q) => q.id === id),
  })
}

export function useAskQuestion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (question: { text: string; category: QuestionCategory; area?: string }) => apiPost<QuestionDto>('/questions', { question }),
    onSuccess: (question) => {
      // The answer IS the new thread: put it in the cache so the thread opens without a request
      queryClient.setQueryData(detailKey(question.id), question)
      void queryClient.invalidateQueries({ queryKey: [...questionsKey, 'list'] })
      void queryClient.invalidateQueries({ queryKey: meKey }) // questionsCount
    },
  })
}

export function useDeleteQuestion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => apiDelete<void>(`/questions/${id}`),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: detailKey(id) })
      void queryClient.invalidateQueries({ queryKey: [...questionsKey, 'list'] })
      void queryClient.invalidateQueries({ queryKey: meKey })
    },
  })
}

export function useAddAnswer(questionId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => apiPost<AnswerDto>(`/questions/${questionId}/answers`, { answer: { text } }),
    onSuccess: (answer) => {
      // Append to the open thread right away, then let lists and counts catch up
      queryClient.setQueryData<QuestionDto>(detailKey(questionId), (q) =>
        q ? { ...q, answersCount: q.answersCount + 1, answers: [...(q.answers ?? []), answer] } : q,
      )
      void queryClient.invalidateQueries({ queryKey: [...questionsKey, 'list'] })
      void queryClient.invalidateQueries({ queryKey: meKey }) // answersCount
    },
  })
}

/** "Helpful" heart on an answer. Optimistic in the thread AND in the feed's top answer. */
export function useToggleHelpful() {
  const queryClient = useQueryClient()
  const patchAnswer = (id: number, helpful: boolean) => (a: AnswerDto) =>
    a.id !== id || a.helpfulByMe === helpful ? a : { ...a, helpfulByMe: helpful, helpful: a.helpful + (helpful ? 1 : -1) }
  const patchQuestion = (id: number, helpful: boolean) => (q: QuestionDto) => ({
    ...q,
    topAnswer: q.topAnswer && patchAnswer(id, helpful)(q.topAnswer),
    answers: q.answers?.map(patchAnswer(id, helpful)),
  })

  return useMutation({
    mutationFn: ({ answerId, helpful }: { answerId: number; helpful: boolean }) =>
      helpful ? apiPost<AnswerDto>(`/answers/${answerId}/vote`) : apiDelete<AnswerDto>(`/answers/${answerId}/vote`),
    onMutate: async ({ answerId, helpful }) => ({
      rollback: await patchCache(queryClient, questionsKey, (old) =>
        Array.isArray(old) ? (old as QuestionDto[]).map(patchQuestion(answerId, helpful)) : patchQuestion(answerId, helpful)(old as QuestionDto),
      ),
    }),
    onError: (_error, _vars, context) => context?.rollback(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: questionsKey }),
  })
}
