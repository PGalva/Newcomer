import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useMe } from '@/api/session'
import { Logo } from '@/components/ui/Logo'

/*
 * 0a · Splash (Figma 238:4)
 * Auto-advances after 1.5 s, or on tap. While it shows, GET /me runs in the
 * background (Phase 4d-1): someone already signed in skips the onboarding
 * and goes straight to the Hub.
 */
const AUTO_ADVANCE_MS = 1500

export function SplashScreen() {
  const navigate = useNavigate()
  const { data: me } = useMe()
  // Signed in with a city -> Hub; signed in without one -> Location; otherwise Welcome
  const next = me ? (me.city ? '/hub' : '/onboarding/location') : '/welcome'

  // useEffect runs AFTER the screen is painted. The cleanup function cancels
  // the timer if the user taps first (or leaves), so we never navigate twice.
  // `next` is a dependency: if /me answers during the 1.5 s, the timer restarts
  // with the right destination.
  useEffect(() => {
    const timer = window.setTimeout(() => navigate(next, { replace: true }), AUTO_ADVANCE_MS)
    return () => window.clearTimeout(timer)
  }, [navigate, next])

  return (
    <button
      type="button"
      onClick={() => navigate(next, { replace: true })}
      aria-label="Start Newcomer"
      className="relative flex min-h-dvh w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-grad-splash"
    >
      <span aria-hidden="true" className="absolute top-[120px] -left-20 size-60 rounded-full border border-white/40" />
      <span aria-hidden="true" className="absolute top-[404px] left-[190px] size-[300px] rounded-full border border-white/40" />

      <span className="relative flex flex-col items-center gap-3">
        <Logo size="splash" />
        <span className="text-[15px] leading-[22px] font-medium text-ink">
          Your new home, <span className="font-serif text-[19px] tracking-[-0.4px] italic">together.</span>
        </span>
      </span>

      <span className="absolute bottom-12 text-label-s text-ink/85">Tap to start</span>
    </button>
  )
}
