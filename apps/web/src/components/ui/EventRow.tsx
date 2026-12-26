import { Icon, ICON_STROKE } from '@/components/icons'
import { cn } from '@/lib/utils'
import { Chip, type ChipTone } from './Chip'

/*
 * EventRow · Figma 235:97 (Joined = No | Yes)
 * Meetup row in the map bottom sheet: 56px photo with orange border, title,
 * when · place, category tag + going count, Join / Joined.
 */
type EventRowProps = {
  title: string
  when: string
  category: string
  categoryTone?: ChipTone
  going: number
  joined: boolean
  onToggleJoin?: () => void
  photo?: string
  className?: string
}

export function EventRow({ title, when, category, categoryTone = 'mint', going, joined, onToggleJoin, photo, className }: EventRowProps) {
  const Calendar = Icon.calendar
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-tile border-2 border-orange bg-peach text-peach-ink">
        {photo ? (
          <img src={photo} alt="" className="size-full object-cover" />
        ) : (
          <Calendar size={22} strokeWidth={ICON_STROKE} aria-hidden="true" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-label text-ink">{title}</p>
        <p className="truncate text-caption text-ink-secondary">{when}</p>
        <div className="flex items-center gap-1.5">
          <Chip tone={categoryTone} size="s">
            {category}
          </Chip>
          {/* The count includes the user once they join: derived, not stored */}
          <span className="text-[11px] leading-[14px] text-ink-secondary">{going + (joined ? 1 : 0)} going</span>
        </div>
      </div>
      <button
        type="button"
        aria-pressed={joined}
        aria-label={joined ? `Leave ${title}` : `Join ${title}`}
        onClick={onToggleJoin}
        className={cn(
          // 40px visual height from Figma; ::after grows the tap area to 44px+
          "relative inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full text-label-s after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']",
          joined ? 'border-[1.5px] border-line-strong bg-surface px-3.5 text-ink' : 'bg-grad-action px-[18px] text-on-dark',
        )}
      >
        {joined ? 'Joined' : 'Join'}
      </button>
    </div>
  )
}
