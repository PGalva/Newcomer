import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'

/*
 * "Questions & help / Meetups & buddies". They look like the Tab component,
 * but each one goes to a different URL, so they are links (NavLink), not
 * Radix tabs: the back button and shared links work as expected.
 */
const tabs = [
  { to: '/home', label: 'Questions & help' },
  { to: '/home/meetups', label: 'Meetups & buddies' },
]

export function FeedTabs({ className }: { className?: string }) {
  return (
    <nav aria-label="Community" className={cn('flex gap-6 border-b border-divider', className)}>
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end
          className={({ isActive }) =>
            cn(
              'relative grid h-11 items-center text-[15px] leading-[22px] whitespace-nowrap',
              isActive ? 'font-bold text-ink' : 'font-semibold text-ink-secondary',
            )
          }
        >
          {({ isActive }) => (
            <>
              {t.label}
              {isActive && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] rounded-[3px] bg-grad-tab" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
