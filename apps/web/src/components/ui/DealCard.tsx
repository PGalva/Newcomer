import { Icon, ICON_STROKE } from '@/components/icons'
import { cn } from '@/lib/utils'
import { Avatar } from './Avatar'
import { Button } from './Button'
import { Chip } from './Chip'

/*
 * DealCard · Figma 237:234 (Tone = Peach | Lavender | Mint)
 * Store / discount card: tinted hero with mark, offer pill and save heart;
 * name + kind, detail, place & when, who shared + confirmations + last
 * checked, Directions + See deal.
 */
type DealTone = 'peach' | 'lavender' | 'mint'

const hero: Record<DealTone, { bg: string; mark: string }> = {
  peach: { bg: 'bg-peach', mark: 'text-peach-ink' },
  lavender: { bg: 'bg-lavender', mark: 'text-lavender-ink' },
  mint: { bg: 'bg-mint', mark: 'text-mint-ink' },
}

type DealCardProps = {
  name: string
  /** Store initials shown in the hero mark, e.g. "BR" */
  mark: string
  kind: string
  offer: string
  detail: string
  place: string
  when: string
  sharedBy: { name: string; avatar?: string }
  confirmations: number
  checked: string
  tone?: DealTone
  saved: boolean
  onToggleSave?: () => void
  onDirections?: () => void
  onSeeDeal?: () => void
  className?: string
}

export function DealCard({
  name,
  mark,
  kind,
  offer,
  detail,
  place,
  when,
  sharedBy,
  confirmations,
  checked,
  tone = 'peach',
  saved,
  onToggleSave,
  onDirections,
  onSeeDeal,
  className,
}: DealCardProps) {
  const { Heart, Pin, Clock } = { Heart: Icon.heart, Pin: Icon.pin, Clock: Icon.clock }

  return (
    <article className={cn('flex flex-col overflow-hidden rounded-card bg-surface', className)}>
      <div className={cn('relative h-[116px] w-full overflow-hidden', hero[tone].bg)}>
        {/* Decorative soft ellipse behind the mark */}
        <span aria-hidden="true" className="absolute top-2.5 left-1/2 h-24 w-[150px] -translate-x-1/2 rounded-[50%] bg-white/50" />
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-7 left-1/2 grid size-[60px] -translate-x-1/2 place-items-center rounded-nav border-[2.5px] border-mark-border bg-surface text-[22px] leading-[26px] font-extrabold tracking-[-0.5px]',
            hero[tone].mark,
          )}
        >
          {mark}
        </span>
        <span className="absolute top-3 left-3 inline-flex h-[30px] items-center rounded-full bg-ink px-3 text-[13px] leading-[18px] font-extrabold text-on-dark">
          {offer}
        </span>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
          onClick={onToggleSave}
          className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full bg-surface text-ink"
        >
          <Heart size={20} strokeWidth={ICON_STROKE} className={cn(saved && 'fill-pink-ink text-pink-ink')} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-2 px-4 pt-3.5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="min-w-0 text-[18px] leading-[26px] font-bold tracking-[-0.5px] text-ink">{name}</h3>
          <Chip tone={tone} size="s">
            {kind}
          </Chip>
        </div>
        <p className="text-body-s text-ink-secondary">{detail}</p>
        <div className="flex gap-3.5 text-caption text-neutral-ink">
          <span className="flex items-center gap-1">
            <Pin size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
            {place}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
            {when}
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-[14px] bg-subtle px-2.5 py-2">
          <Avatar name={sharedBy.name} src={sharedBy.avatar} ring="none" size={24} />
          <p className="min-w-0 flex-1 text-caption text-neutral-ink">
            Shared by <strong className="font-bold">{sharedBy.name}</strong> · confirmed by {confirmations}
          </p>
          <p className="text-[11px] leading-[14px] text-ink-muted">{checked}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="m" className="flex-1" onClick={onDirections}>
            Directions
          </Button>
          <Button variant="primary-arrow" size="m" className="flex-1" onClick={onSeeDeal}>
            See deal
          </Button>
        </div>
      </div>
    </article>
  )
}
