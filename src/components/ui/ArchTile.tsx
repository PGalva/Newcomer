import { Link } from 'react-router'
import { cn } from '@/lib/utils'

/*
 * ArchTile · Figma 235:125
 * Group tile with an arch top (radius 999/999/18/18) on orange, photo,
 * member badge and name. 108 × 150.
 */
type ArchTileProps = {
  name: string
  members: number
  photo?: string
  to: string
  className?: string
}

export function ArchTile({ name, members, photo, to, className }: ArchTileProps) {
  return (
    <Link
      to={to}
      aria-label={`${name}, ${members} members`}
      className={cn('flex h-[150px] w-[108px] shrink-0 flex-col gap-1.5 rounded-t-full rounded-b-nav bg-orange p-1', className)}
    >
      <span className="relative h-[92px] w-full overflow-hidden rounded-t-full rounded-b-[14px] bg-peach">
        {photo && <img src={photo} alt="" className="size-full object-cover" />}
        <span className="absolute top-[68px] left-1.5 inline-flex h-[18px] items-center rounded-full bg-surface px-1.5 text-[10px] leading-[14px] font-extrabold text-ink">
          {members}
        </span>
      </span>
      <span className="line-clamp-2 px-1.5 text-[12px] leading-[14px] font-extrabold text-ink">{name}</span>
    </Link>
  )
}
