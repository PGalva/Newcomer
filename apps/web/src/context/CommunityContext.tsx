import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { people, seedQuestions, type Person, type Question, type QuestionCategory } from '@/mocks/community'
import { useOnboarding } from './OnboardingContext'

/*
 * Community "drawer" (ADR 0013): questions, answers and which answers the
 * user found helpful. Read by Home, the question thread and (Phase 3c-2)
 * the Profile, so it lives above the router like the other drawers.
 */
type CommunityValue = {
  questions: Question[]
  getQuestion: (id: string) => Question | undefined
  /** Resolves an author id to a person; "me" uses the onboarding name */
  person: (id: string) => Person
  isHelpful: (answerId: string) => boolean
  toggleHelpful: (questionId: string, answerId: string) => void
  askQuestion: (text: string, category: QuestionCategory) => string
  addAnswer: (questionId: string, text: string) => void
}

const CommunityContext = createContext<CommunityValue | undefined>(undefined)

export function CommunityProvider({ children }: { children: ReactNode }) {
  const { name } = useOnboarding()
  const [questions, setQuestions] = useLocalStorage<Question[]>('nc.questions', seedQuestions)
  const [helpful, setHelpful] = useLocalStorage<string[]>('nc.helpful', [])

  const value = useMemo<CommunityValue>(() => {
    const me: Person = { ...people.me, name: name ?? people.me.name }
    return {
      questions,
      getQuestion: (id) => questions.find((q) => q.id === id),
      person: (id) => (id === 'me' ? me : (people as Record<string, Person>)[id] ?? { id, name: 'Neighbour', residency: '' }),
      isHelpful: (answerId) => helpful.includes(answerId),
      toggleHelpful: (questionId, answerId) => {
        const wasHelpful = helpful.includes(answerId)
        setHelpful((list) => (wasHelpful ? list.filter((x) => x !== answerId) : [...list, answerId]))
        // Nested immutable update: new array of questions, new question, new answers array
        setQuestions((qs) =>
          qs.map((q) =>
            q.id !== questionId
              ? q
              : { ...q, answers: q.answers.map((a) => (a.id === answerId ? { ...a, helpful: a.helpful + (wasHelpful ? -1 : 1) } : a)) },
          ),
        )
      },
      askQuestion: (text, category) => {
        const id = `q-${Date.now()}`
        const area = 'West Vancouver'
        setQuestions((qs) => [{ id, authorId: 'me', minutesAgo: 0, text, category, area, answers: [] }, ...qs])
        return id
      },
      addAnswer: (questionId, text) => {
        setQuestions((qs) =>
          qs.map((q) =>
            q.id === questionId
              ? { ...q, answers: [...q.answers, { id: `a-${Date.now()}`, authorId: 'me', text, minutesAgo: 0, helpful: 0 }] }
              : q,
          ),
        )
      },
    }
  }, [questions, setQuestions, helpful, setHelpful, name])

  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>
}

export function useCommunity() {
  const ctx = useContext(CommunityContext)
  if (!ctx) throw new Error('useCommunity must be used inside <CommunityProvider>')
  return ctx
}
