import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/*
 * Chip · Figma 233:122
 * Tone = Ink (selected) | Lavender | Pink | Peach | Mint | Violet | Neutral
 *        | Outline | Glass | Orange | White                       ->  tone
 * Size = M (30px filter chip, 13px) | S (22px tag, 11px bold)     ->  size
 */
const chipVariants = cva('inline-flex shrink-0 items-center rounded-full whitespace-nowrap', {
  variants: {
    tone: {
      ink: 'bg-ink text-on-dark',
      lavender: 'bg-lavender text-lavender-ink',
      pink: 'bg-pink text-pink-ink',
      peach: 'bg-peach text-peach-ink',
      mint: 'bg-mint text-mint-ink',
      violet: 'bg-violet text-violet-ink',
      neutral: 'bg-page text-neutral-ink',
      outline: 'border-[1.5px] border-line-strong text-ink',
      glass: 'border-[1.5px] border-white bg-glass text-ink',
      orange: 'bg-orange text-ink',
      white: 'bg-surface text-ink',
    },
    size: {
      m: 'h-[30px] px-3 text-[13px] leading-[18px] font-semibold',
      s: 'h-[22px] px-2.5 text-tag',
    },
  },
  // Figma detail: the selected (Ink) filter chip is bold, the others semibold
  compoundVariants: [{ tone: 'ink', size: 'm', className: 'font-bold' }],
  defaultVariants: { tone: 'neutral', size: 'm' },
})

type ChipProps = ComponentProps<'span'> &
  VariantProps<typeof chipVariants> & {
    /** Render a <button> (filter chips) or a <Link> with chip styles */
    asChild?: boolean
  }

export function Chip({ tone, size, asChild = false, className, ...props }: ChipProps) {
  const Comp = asChild ? Slot : 'span'
  return <Comp className={cn(chipVariants({ tone, size }), className)} {...props} />
}

export { chipVariants }
export type ChipTone = NonNullable<VariantProps<typeof chipVariants>['tone']>
