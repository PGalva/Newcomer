import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { Icon, ICON_STROKE, type IconName } from '@/components/icons'
import { cn } from '@/lib/utils'

/*
 * IconButton · Figma 233:75
 * Style = Outline | Gradient | Glass | Dark  ->  variant. Always a 44px circle.
 */
const iconButtonVariants = cva(
  'inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-transform active:scale-95 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        outline: 'border-[1.5px] border-line-strong text-ink',
        gradient: 'bg-grad-action-round text-on-dark shadow-action',
        glass: 'bg-glass-strong text-ink',
        dark: 'bg-ink text-on-dark',
      },
    },
    defaultVariants: { variant: 'outline' },
  },
)

type IconButtonProps = Omit<ComponentProps<'button'>, 'children'> &
  VariantProps<typeof iconButtonVariants> & {
    /** Name from the Figma icon set (src/components/icons.ts) */
    icon: IconName
    /**
     * Required on purpose: an icon-only button has no visible text,
     * so screen readers need this label (e.g. "Go back").
     */
    'aria-label': string
  }

export function IconButton({ variant, icon, className, type = 'button', ...props }: IconButtonProps) {
  const Glyph = Icon[icon]
  return (
    <button type={type} className={cn(iconButtonVariants({ variant }), className)} {...props}>
      <Glyph size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
    </button>
  )
}
