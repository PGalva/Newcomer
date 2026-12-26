import { Slot } from '@radix-ui/react-slot'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/*
 * FieldLabel · Figma 233:123
 * Green tag label used on the orange form panel (#3FB59B / #0B2E27).
 * By default a real <label> (clicking it focuses the input in htmlFor).
 * With asChild it can style another element, e.g. a <legend> for a group of choices.
 */
type FieldLabelProps = ComponentProps<'label'> & { asChild?: boolean }

export function FieldLabel({ asChild = false, className, ...props }: FieldLabelProps) {
  const Comp = asChild ? Slot : 'label'
  return (
    <Comp
      className={cn(
        'inline-flex h-5 items-center rounded-[6px] bg-label-green px-3 text-[13px] leading-[18px] font-extrabold tracking-[0.4px] whitespace-nowrap text-label-green-text',
        className,
      )}
      {...props}
    />
  )
}
