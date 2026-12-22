import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Logo } from '@/components/ui/Logo'

/*
 * 0a · Splash (Figma 238:4)
 * Auto-advances to Welcome after 1.5 s, or on tap.
 */
const AUTO_ADVANCE_MS = 1500

export function SplashScreen() {
  const navigate = useNavigate()

  // useEffect runs AFTER the screen is painted. The cleanup function cancels
  // the timer if the user taps first (or leaves), so we never navigate twice.
  useEffect(() => {
    const timer = window.setTimeout(() => navigate('/welcome', { replace: true }), AUTO_ADVANCE_MS)
    return () => window.clearTimeout(timer)
  }, [navigate])

  return (
    <button
      type="button"
      onClick={() => navigate('/welcome', { replace: true })}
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
