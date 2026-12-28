import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { AlertCard } from '@/components/ui/AlertCard'
import { EmergencyCard } from '@/components/ui/EmergencyCard'
import { LocationPill } from '@/components/ui/LocationPill'
import { Logo } from '@/components/ui/Logo'
import { ProgressCard } from '@/components/ui/ProgressCard'
import { StepRow } from '@/components/ui/StepRow'
import { Toast } from '@/components/ui/Toast'
import { useChecklist, useToggleStep } from '@/api/checklist'
import { useOnboarding } from '@/context/OnboardingContext'
import { InlineError, InlineLoading } from '@/screens/StatusScreen'
import { NextStepCard } from './NextStepCard'

/*
 * 2 · Survival Hub (Figma 239:56)
 * The checklist comes from the API (GET /checklist) through TanStack Query.
 * Ticking is optimistic: the row, the count and the next step change at once,
 * and go back by themselves if the server refuses (ADR 0023).
 */
type ToastState = { kind: 'undo'; id: string; title: string } | { kind: 'error' } | null

export function HubScreen() {
  const { city } = useOnboarding()
  const checklist = useChecklist()
  const toggleStep = useToggleStep()
  const Arrow = Icon['arrow-up-right']

  // What the toast says. Local UI state: only this screen shows it.
  const [toast, setToast] = useState<ToastState>(null)

  // useCallback keeps the same function between renders, so the Toast's
  // timer effect doesn't restart on every re-render of the Hub.
  const closeToast = useCallback(() => setToast(null), [])

  function setDone(id: string, done: boolean) {
    // Per-call onError: this screen tells the user, the hook already rolled back
    toggleStep.mutate({ id, done }, { onError: () => setToast({ kind: 'error' }) })
  }

  function handleToggle(id: string, title: string, wasDone: boolean) {
    setDone(id, !wasDone)
    setToast(wasDone ? { kind: 'undo', id, title } : null) // ticking needs no undo; unticking does
  }

  const data = checklist.data
  return (
    <main className="flex flex-1 flex-col gap-5 bg-grad-hub px-5 pt-4 pb-[110px]">
      <header className="flex min-h-11 items-center justify-between">
        <Logo />
        {city && <LocationPill city={city.name} />}
      </header>

      <section className="flex flex-col items-center gap-2.5 pt-2 text-center">
        <p className="text-eyebrow text-eyebrow-pink">• Your first weeks in BC</p>
        <h1 className="text-[38px] leading-[38px] font-bold tracking-[-1.6px] text-ink">
          Your survival kit for <span className="accent text-accent-hub">a calm start.</span>
        </h1>
        <p className="w-[300px] text-[14px] leading-[21px] text-ink-secondary">
          The key cards, permits and warnings you'll need in your first weeks in British Columbia, in the right order.
        </p>
      </section>

      {checklist.isPending && <InlineLoading label="Loading your checklist…" />}
      {checklist.isError && <InlineError what="your checklist" onRetry={() => checklist.refetch()} />}

      {data && (
        <ProgressCard done={data.doneCount} total={data.total} title={`${data.doneCount} of ${data.total} essentials done`} />
      )}

      {!data ? null : data.nextStep ? (
        <NextStepCard step={data.nextStep} />
      ) : (
        <p className="rounded-card border border-line bg-surface p-4 text-body text-ink">
          All essentials done. <span className="accent">Welcome home.</span>
        </p>
      )}

      <section aria-labelledby="checklist-title" className="flex flex-col gap-3 pt-2">
        <div className="flex flex-col gap-1">
          <p className="text-eyebrow text-[#6366f1]">Your document checklist</p>
          <h2 id="checklist-title" className="text-heading-m text-ink">
            Start with the essentials
          </h2>
          <p className="text-body-s text-ink-secondary">Tap a step to mark it done.</p>
        </div>
        <div className="flex flex-col gap-2">
          {data?.steps.map((step) => (
            <StepRow
              key={step.id}
              number={String(step.number).padStart(2, '0')}
              title={step.title}
              meta={step.meta}
              tint={step.tint}
              state={step.state}
              onToggle={() => handleToggle(step.id, step.title, step.state === 'done')}
            />
          ))}
        </div>
      </section>

      <Link to="/hub/deals" className="flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3.5">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-tile bg-peach text-[20px] leading-[26px] font-extrabold text-peach-ink">
          %
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-title text-ink">Save money like a local</span>
          <span className="text-body-s text-ink-secondary">Stores, discounts & tips from neighbours</span>
        </span>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-grad-action-round text-on-dark">
          <Arrow size={18} strokeWidth={ICON_STROKE} />
        </span>
      </Link>

      <section aria-labelledby="watch-out-title" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-eyebrow text-accent">Don't fall for it</p>
          <h2 id="watch-out-title" className="text-heading-m text-ink">
            Watch <span className="accent text-accent-hub">out</span>
          </h2>
        </div>
        <AlertCard
          tone="peach"
          category="Housing"
          title="Rental scams"
          body="Never send a deposit before viewing in person. In BC a damage deposit is at most half a month's rent."
        />
        <AlertCard
          tone="pink"
          category="Going out"
          title="ID at bars and liquor stores"
          body="The legal age is 19 and you may be asked for two pieces of ID. Carry your passport or BC Services Card."
        />
      </section>

      <EmergencyCard />

      {/* Fixed just above the BottomNav, inside the 390px column */}
      <Toast
        className="fixed inset-x-0 bottom-[96px] z-30 mx-auto max-w-[390px] px-4"
        message={
          toast?.kind === 'undo' ? `${toast.title} marked as not done` : toast?.kind === 'error' ? "Couldn't save that. Check your connection." : null
        }
        actionLabel={toast?.kind === 'undo' ? 'Undo' : undefined}
        onAction={() => {
          if (toast?.kind === 'undo') setDone(toast.id, true)
          closeToast()
        }}
        onClose={closeToast}
      />
    </main>
  )
}
