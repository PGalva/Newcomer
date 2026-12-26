import { useId, useState } from 'react'
import { Icon, ICON_STROKE } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { tintClasses } from '@/components/ui/tints'
import { cn } from '@/lib/utils'
import type { Step } from '@/mocks/checklist'

/*
 * "Next step" card (Figma 239:84). Composed only in the Hub, so it lives
 * next to the screen instead of in components/ui (handoff: "no Figma component").
 */
export function NextStepCard({ step, number }: { step: Step; number: number }) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const Chevron = Icon['chevron-right']
  const StepIcon = Icon[step.icon]

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-line bg-surface">
      <div className={cn('grid h-[150px] place-items-center', step.art ? 'bg-lavender' : tintClasses[step.tint])}>
        {step.art ? (
          <img src={step.art} alt="" className="h-[150px] w-full object-cover" />
        ) : (
          <StepIcon size={56} strokeWidth={1.4} aria-hidden="true" />
        )}
      </div>
      <div className="flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <p className="text-eyebrow tracking-[1.6px] text-eyebrow-pink">Next step · {String(number).padStart(2, '0')}</p>
          <Chip tone={step.tint} size="s">
            {step.category}
          </Chip>
        </div>
        <h2 className="text-heading-s text-ink">{step.title}</h2>
        <p className="text-body-s text-ink-secondary">{step.description}</p>
        <p className="text-caption text-ink-muted">{step.source}</p>

        {/* Disclosure pattern: aria-expanded + aria-controls tell screen readers what the button opens */}
        {open && (
          <ul id={listId} className="mt-1 flex list-disc flex-col gap-1 rounded-tile bg-subtle py-3 pr-3 pl-7 text-body-s text-neutral-ink">
            {step.needs.map((need) => (
              <li key={need}>{need}</li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((o) => !o)}
            className="flex min-h-11 cursor-pointer items-center gap-1 text-label-s text-ink"
          >
            What you'll need
            <Chevron size={16} strokeWidth={ICON_STROKE} aria-hidden="true" className={cn('transition-transform', open && 'rotate-90')} />
          </button>
          {step.link ? (
            <Button asChild variant="primary-arrow" size="m">
              <a href={step.link} target="_blank" rel="noreferrer">
                Start now
              </a>
            </Button>
          ) : (
            <Button variant="primary-arrow" size="m" onClick={() => setOpen(true)}>
              Start now
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
