import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/*
 * FieldLabel · Figma 233:123
 * Green tag label used on the orange form panel (#3FB59B / #0B2E27).
 * It's a real <label>, so clicking it focuses the input it points to (htmlFor).
 */
export function FieldLabel({ className, ...props }: ComponentProps<'label'>) {
  return (
    <label
      className={cn(
        'inline-flex h-5 items-center rounded-[6px] bg-label-green px-3 text-[13px] leading-[18px] font-extrabold tracking-[0.4px] text-label-green-text',
        className,
      )}
      {...props}
    />
  )
}
