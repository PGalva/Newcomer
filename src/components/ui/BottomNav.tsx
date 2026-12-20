import { NavLink } from 'react-router'
import { Icon, ICON_STROKE, type IconName } from '@/components/icons'
import { cn } from '@/lib/utils'

/*
 * BottomNav · Figma 233:228 (Active = Home | Hub | Chat | Profile)
 *
 * Figma needs an "Active" variant; code doesn't: NavLink compares its `to`
 * with the current URL and tells us `isActive`. The route IS the state.
 *
 * Positioning (fixed, left/right 16, bottom 20) belongs to the screen layout
 * in Phase 3, not to this component, so it can be reused or tested anywhere.
 */
const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/home', label: 'Home', icon: 'home' },
  { to: '/hub', label: 'Survival Hub', icon: 'hub' },
  { to: '/chat', label: 'Chat', icon: 'chat' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

export function BottomNav({ className }: { className?: string }) {
  return (
    <nav
      aria-label="Main"
      className={cn('flex h-[60px] w-full max-w-[358px] items-center justify-between rounded-nav bg-nav px-[26px] shadow-nav', className)}
    >
      {items.map(({ to, label, icon }) => {
        const Glyph = Icon[icon]
        return (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              cn('relative grid size-12 place-items-center rounded-tile transition-colors', isActive ? 'text-on-dark' : 'text-nav-icon')
            }
          >
            {({ isActive }) => (
              <>
                <Glyph size={22} strokeWidth={ICON_STROKE} aria-hidden="true" />
                {isActive && (
                  <svg aria-hidden="true" viewBox="0 0 10 7" className="absolute -bottom-[3px] h-[7px] w-2.5 fill-orange">
                    <path d="M5 0 10 7H0z" />
                  </svg>
                )}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}
