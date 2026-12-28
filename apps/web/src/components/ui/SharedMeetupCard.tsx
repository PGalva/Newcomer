import { Icon, ICON_STROKE } from '@/components/icons'
import { cn } from '@/lib/utils'
import { EventRow } from './EventRow'

/*
 * Shared meetup · Figma 246:728
 * A meetup posted inside a chat: orange border, "Meetup shared by …" label,
 * and the same EventRow as the map, so Join here and Join on the map are
 * one action (the screen passes the joined state from the API).
 */
type SharedMeetupCardProps = {
  /** "Camila" or "You" */
  sharedBy: string
  title: string
  when: string
  category: string
  categoryTone?: Parameters<typeof EventRow>[0]['categoryTone']
  going: number
  joined: boolean
  onToggleJoin?: () => void
  photo?: string
  className?: string
}

export function SharedMeetupCard({ sharedBy, className, ...event }: SharedMeetupCardProps) {
  const Calendar = Icon.calendar
  return (
    <div className={cn('flex flex-col gap-2 rounded-nav border-[1.5px] border-orange bg-surface p-3', className)}>
      <p className="flex items-center gap-1.5 text-tag text-peach-ink">
        <Calendar size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
        Meetup shared by {sharedBy}
      </p>
      <EventRow {...event} />
    </div>
  )
}
