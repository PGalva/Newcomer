import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/*
 * Avatar · Figma 233:153
 * Ring = Gradient (feeds) | Orange (chat) | None  ->  ring
 * Size = 24 | 42 | 52                             ->  size
 *
 * Built on Radix Avatar: it waits for the image to load and shows the
 * initials (fallback) if the photo is missing or broken.
 */
const avatarVariants = cva('relative inline-flex shrink-0 rounded-full', {
  variants: {
    ring: {
      gradient: 'bg-grad-avatar p-0.5',
      orange: 'bg-orange p-0.5',
      none: '',
    },
    size: {
      24: 'size-6 text-[9px]',
      42: 'size-[42px] text-[13px]',
      52: 'size-[52px] text-[15px]',
    },
  },
  defaultVariants: { ring: 'gradient', size: 42 },
})

type AvatarProps = VariantProps<typeof avatarVariants> & {
  src?: string
  /** Person's name: used as alt text and to build the initials */
  name: string
  className?: string
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

export function Avatar({ src, name, ring, size, className }: AvatarProps) {
  const hasRing = ring !== 'none'
  // Ring variants: 2px ring + 2px white inner border (handoff spec)
  const inner = cn('size-full rounded-full object-cover', hasRing && 'border-2 border-surface')

  return (
    <AvatarPrimitive.Root className={cn(avatarVariants({ ring, size }), className)}>
      <AvatarPrimitive.Image src={src} alt={name} className={inner} />
      <AvatarPrimitive.Fallback
        delayMs={src ? 300 : 0}
        className={cn(inner, 'grid place-items-center bg-lavender font-bold text-lavender-ink')}
      >
        {initials(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}
