import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/*
 * ArchPhoto · the small arch shapes from Figma
 *   s = "Group arch avatar" in the group chat header (246:698), 40 × 48
 *   m = "Mini tile" in the profile hero (247:703), 54 × 72
 * Same idea as ArchTile (orange frame, arch top) without name or badge.
 * The inner photo sits 3px inside the frame, with a 2px smaller bottom radius.
 * inline-block: a <span> ignores width/height unless it's a block or a flex item.
 */
const archVariants = cva('relative inline-block shrink-0 overflow-hidden rounded-t-full bg-orange p-[3px]', {
  variants: {
    size: {
      s: 'h-12 w-10 rounded-b-[10px]',
      m: 'h-[72px] w-[54px] rounded-b-[10px]',
    },
  },
  defaultVariants: { size: 's' },
})

type ArchPhotoProps = VariantProps<typeof archVariants> & {
  src?: string
  className?: string
}

export function ArchPhoto({ src, size, className }: ArchPhotoProps) {
  return (
    <span className={cn(archVariants({ size }), className)}>
      <span className="block size-full overflow-hidden rounded-t-full rounded-b-[8px] bg-peach">
        {src && <img src={src} alt="" className="size-full object-cover" />}
      </span>
    </span>
  )
}
