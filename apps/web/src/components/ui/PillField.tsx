import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { FieldLabel } from './FieldLabel'

/*
 * Field · Figma 233:125
 * Pill input on the orange panel: white 1.5px border, 22% white fill,
 * green FieldLabel overlapping the top-left edge.
 *
 * Composition: PillField is built FROM FieldLabel, just like the Figma
 * component contains a FieldLabel instance.
 */
type PillFieldProps = ComponentProps<'input'> & {
  label: string
  /** Validation message under the field (e.g. from the API's 422 details) */
  error?: string
}

export function PillField({ label, id, className, error, ...props }: PillFieldProps) {
  // useId() creates a stable unique id, so <label htmlFor> and <input id>
  // stay linked even when the same field is rendered twice on a page.
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className={cn('relative pt-2.5', className)}>
      <input
        id={inputId}
        className={cn(
          'h-[50px] w-full rounded-full border-[1.5px] border-white bg-glass px-6 text-center text-[15px] leading-[22px] font-semibold text-ink outline-none placeholder:text-ink/55 focus-visible:border-ink',
          error && 'border-ink',
        )}
        // A screen reader announces the message when the field is focused
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      <FieldLabel htmlFor={inputId} className="absolute top-0 left-[34px]">
        {label}
      </FieldLabel>
      {error && (
        <p id={errorId} className="mt-1 px-6 text-center text-caption font-semibold text-ink">
          {error}
        </p>
      )}
    </div>
  )
}
