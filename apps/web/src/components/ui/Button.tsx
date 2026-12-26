import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { Icon, ICON_STROKE } from '@/components/icons'
import { cn } from '@/lib/utils'

/*
 * Button · Figma 233:60
 * Style = Primary Arrow | Primary | Outline | White   ->  variant
 * Size  = L (52) | M (44)                              ->  size
 */
const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center rounded-full whitespace-nowrap transition-transform active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        'primary-arrow': 'justify-between gap-2.5 bg-grad-action pr-1.5 pl-5 text-on-dark shadow-action',
        primary: 'justify-center bg-grad-action px-[22px] text-on-dark shadow-action',
        outline: 'justify-center border-[1.5px] border-line-strong px-[22px] text-ink',
        white: 'justify-center bg-surface px-[22px] text-ink',
      },
      size: {
        l: 'h-[52px] text-title',
        m: 'h-11 text-label',
      },
    },
    defaultVariants: { variant: 'primary', size: 'l' },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (e.g. a router <Link>) with the button styles */
    asChild?: boolean
  }

const ArrowIcon = Icon['arrow-up-right']

export function Button({ variant, size, asChild = false, className, children, ...props }: ButtonProps) {
  // Slot merges our props/classes into the child instead of rendering a <button>
  const Comp = asChild ? Slot : 'button'
  const isArrow = variant === 'primary-arrow'

  return (
    <Comp className={cn(buttonVariants({ variant, size }), className)} {...props}>
      <Slottable>{children}</Slottable>
      {isArrow && (
        <span
          aria-hidden="true"
          className={cn(
            'grid shrink-0 place-items-center rounded-full bg-surface text-action-start',
            size === 'm' ? 'size-8' : 'size-[38px]',
          )}
        >
          <ArrowIcon size={size === 'm' ? 16 : 18} strokeWidth={ICON_STROKE} />
        </span>
      )}
    </Comp>
  )
}

export { buttonVariants }
