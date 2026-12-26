import { Icon } from '@/components/icons'
import { cn } from '@/lib/utils'
import { tintClasses, type Tint } from './tints'

/*
 * StepRow · Figma 235:59 (State = Done | Next | Todo)
 * Survival Hub checklist row. Tap toggles done.
 *
 * The row does NOT keep its own "done" state. The Hub screen owns the whole
 * checklist (it also feeds the ProgressCard and decides which step is "next"),
 * so StepRow receives `state` and reports taps with `onToggle`.
 * This is "lifting state up": the closest common parent owns shared state.
 */
export type StepState = 'done' | 'next' | 'todo'

type StepRowProps = {
  number: string
  title: string
  meta: string
  state: StepState
  tint?: Tint
  onToggle?: () => void
  className?: string
}

export function StepRow({ number, title, meta, state, tint = 'mint', onToggle, className }: StepRowProps) {
  const Check = Icon.check
  const done = state === 'done'

  return (
    // role="checkbox" + aria-checked: screen readers announce "Canadian phone plan, checkbox, checked"
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      onClick={onToggle}
      className={cn(
        'flex w-full cursor-pointer items-center gap-3 rounded-nav border border-line bg-surface px-3.5 py-3 text-left transition-colors active:bg-subtle',
        className,
      )}
    >
      <span className={cn('grid size-11 shrink-0 place-items-center rounded-[14px] text-[13px] leading-[18px] font-extrabold', tintClasses[tint])}>
        {number}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {/* The orange ring alone didn't explain itself in review, so the next step is also labelled in text */}
        {state === 'next' && <span className="text-[11px] leading-[14px] font-bold tracking-[1.2px] text-action-start uppercase">Next step</span>}
        <span className="text-[15px] leading-[22px] font-bold text-ink">{title}</span>
        <span className="text-caption text-ink-secondary">{meta}</span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'grid size-7 shrink-0 place-items-center rounded-full',
          state === 'done' && 'bg-grad-step-done text-on-dark',
          state === 'next' && 'border-2 border-action-start',
          state === 'todo' && 'border-2 border-step-todo',
        )}
      >
        {done && <Check size={16} strokeWidth={2.4} />}
      </span>
    </button>
  )
}

