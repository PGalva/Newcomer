import type { ComponentProps } from 'react'
import { Icon, ICON_STROKE } from '@/components/icons'
import { cn } from '@/lib/utils'

/*
 * LocationPill · Figma 233:35
 * Current city with a live dot. Tapping opens the city selector.
 * Chevron = Yes | No  ->  chevron
 */
type LocationPillProps = Omit<ComponentProps<'button'>, 'children'> & {
  city: string
  chevron?: boolean
}

export function LocationPill({ city, chevron = false, className, type = 'button', ...props }: LocationPillProps) {
  const ChevronDown = Icon['chevron-down']
  return (
    <button
      type={type}
      aria-label={`Current city: ${city}. Change city`}
      className={cn(
        'relative inline-flex min-h-[22px] cursor-pointer items-center gap-1.5 text-[13px] leading-[18px] font-semibold text-link',
        // The pill is only 22px tall in the design, but touch targets must be
        // at least 44px: an invisible ::after extends the tap area by 11px each side.
        "after:absolute after:-inset-x-2 after:-inset-y-[11px] after:content-['']",
        className,
      )}
      {...props}
    >
      {city}
      <span aria-hidden="true" className="size-[7px] rounded-full bg-online" />
      {chevron && <ChevronDown aria-hidden="true" size={14} strokeWidth={ICON_STROKE} />}
    </button>
  )
}
