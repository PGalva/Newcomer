import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { StepState } from '@/components/ui/StepRow'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { initialDone, steps, type Step, type StepId } from '@/mocks/checklist'

/*
 * Checklist "drawer" (ADR 0011). Stores ONE fact: which steps are done.
 * Everything else (count, next step, each row's state) is derived here,
 * once, so the Hub and the Profile can never disagree.
 */
type ChecklistValue = {
  steps: (Step & { state: StepState })[]
  doneCount: number
  total: number
  nextStep: Step | null
  toggle: (id: StepId) => void
}

const ChecklistContext = createContext<ChecklistValue | undefined>(undefined)

export function ChecklistProvider({ children }: { children: ReactNode }) {
  const [done, setDone] = useLocalStorage<Partial<Record<StepId, boolean>>>('nc.checklist', initialDone)

  const value = useMemo<ChecklistValue>(() => {
    const nextStep = steps.find((s) => !done[s.id]) ?? null
    return {
      steps: steps.map((s) => ({
        ...s,
        state: done[s.id] ? 'done' : s.id === nextStep?.id ? 'next' : 'todo',
      })),
      doneCount: steps.filter((s) => done[s.id]).length,
      total: steps.length,
      nextStep,
      toggle: (id) => setDone((prev) => ({ ...prev, [id]: !prev[id] })),
    }
  }, [done, setDone])

  return <ChecklistContext.Provider value={value}>{children}</ChecklistContext.Provider>
}

export function useChecklist() {
  const ctx = useContext(ChecklistContext)
  if (!ctx) throw new Error('useChecklist must be used inside <ChecklistProvider>')
  return ctx
}
