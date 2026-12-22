import { Icon, ICON_STROKE } from '@/components/icons'
import { cn } from '@/lib/utils'

/*
 * EmergencyCard · Figma 237:237
 * Offline emergency card (911 / 811 / 988), cached on first launch.
 *
 * The numbers are real tel: links, so one tap dials on a phone. Content is
 * static on purpose: it must render with no network.
 */
const numbers = [
  { number: '911', label: 'Emergency', className: 'bg-emergency' },
  { number: '811', label: 'Nurse line', className: 'bg-dark-card-raised' },
  { number: '988', label: 'Crisis line', className: 'bg-dark-card-raised' },
]

type EmergencyCardProps = {
  /** Shown so the user can show a driver where they live */
  address?: string
  supportHref?: string
  className?: string
}

export function EmergencyCard({ address = '[YOUR ADDRESS]', supportHref = '#support', className }: EmergencyCardProps) {
  const ChevronRight = Icon['chevron-right']
  return (
    <section aria-labelledby="emergency-title" className={cn('relative flex flex-col gap-3 overflow-hidden rounded-[24px] bg-dark-card p-5', className)}>
      {/* Decorative ring, bottom-right */}
      <span aria-hidden="true" className="absolute top-[210px] left-[190px] size-[220px] rounded-full border border-white/10" />
      <p className="text-eyebrow text-eyebrow-indigo">Need a hand?</p>
      <h2 id="emergency-title" className="text-[22px] leading-[27px] font-semibold tracking-[-0.5px] text-on-dark">
        You don't have to figure it out alone.
      </h2>
      <p className="text-body-s text-on-dark-muted">Emergency numbers work offline. Free newcomer services can help with forms and translations.</p>
      <div className="relative flex gap-2">
        {numbers.map((n) => (
          <a
            key={n.number}
            href={`tel:${n.number}`}
            aria-label={`Call ${n.number}, ${n.label}`}
            className={cn('flex h-16 flex-1 flex-col items-center justify-center gap-0.5 rounded-tile text-on-dark', n.className)}
          >
            <span className="text-[18px] leading-[26px] font-extrabold tracking-[-0.5px]">{n.number}</span>
            <span className="text-caption">{n.label}</span>
          </a>
        ))}
      </div>
      <p className="text-caption text-on-dark-muted">My address: {address} · show this to a driver</p>
      <a href={supportHref} className="relative inline-flex min-h-11 items-center gap-1 self-start text-label-s text-on-dark">
        Find support near you
        <ChevronRight size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
      </a>
    </section>
  )
}
