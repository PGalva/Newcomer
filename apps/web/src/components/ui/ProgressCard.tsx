import { cn } from '@/lib/utils'

/*
 * ProgressCard · Figma 237:260
 * Hub progress: ring (3/7) + summary. The ring is an SVG circle with
 * stroke-dasharray, as the Figma description asks.
 *
 * How the ring works: a circle's stroke is a dashed line around it.
 * stroke-dasharray = "<visible length> <gap>". Visible = circumference × done/total.
 */
type ProgressCardProps = {
  done: number
  total: number
  title?: string
  subtitle?: string
  className?: string
}

const SIZE = 60
const STROKE = 6
const RADIUS = (52 - STROKE) / 2 // outer edge = the 52px ellipse in Figma
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ProgressCard({ done, total, title, subtitle = 'Each step unlocks the next one.', className }: ProgressCardProps) {
  // Derived values are computed during render, never stored in state
  const ratio = total > 0 ? Math.min(done / total, 1) : 0
  const visible = CIRCUMFERENCE * ratio

  return (
    <div className={cn('flex items-center gap-3.5 rounded-card border border-line bg-surface px-4 py-3.5', className)}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label="Essentials completed"
        className="relative grid size-[60px] shrink-0 place-items-center"
      >
        {/* -rotate-90: SVG circles start at 3 o'clock; the design starts at 12 */}
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" strokeWidth={STROKE} className="stroke-progress-track" />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${visible} ${CIRCUMFERENCE}`}
            className="stroke-accent-hub transition-[stroke-dasharray] duration-500"
          />
        </svg>
        <span className="relative text-[14px] leading-5 font-extrabold text-ink">
          {done}/{total}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-title text-ink">{title ?? `${done} of ${total} essentials done`}</p>
        <p className="text-body-s text-ink-secondary">{subtitle}</p>
      </div>
    </div>
  )
}
