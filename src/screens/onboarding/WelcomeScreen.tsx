import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { cn } from '@/lib/utils'
import { welcomeSlides } from '@/mocks/onboarding'

/*
 * 0b · Welcome (Figma 238:18) – 3 slides
 * The collage is decoration (aria-hidden); only the copy changes per slide.
 */
export function WelcomeScreen() {
  // Local UI state: only this screen cares which slide is showing
  const [index, setIndex] = useState(0)
  const slide = welcomeSlides[index]

  return (
    <main className="flex min-h-dvh flex-col overflow-x-hidden">
      {/*
        The collage takes real space in the layout (560px, as in the Figma frame).
        If it were absolutely positioned over the page, a short screen would pull
        the bottom copy up on top of the flags. Now short screens scroll instead.
      */}
      <div className="relative h-[560px] shrink-0">
        <Collage />
        <header className="relative flex items-center justify-between px-4 pt-[26px]">
          <Logo />
          <Link to="/onboarding/location" className="grid min-h-11 place-items-center px-1 text-label text-ink">
            Skip
          </Link>
        </header>
      </div>

      <section className="relative mt-auto flex flex-col gap-5 px-5 pb-7">
        {/* aria-live: screen readers announce the new copy when the slide changes */}
        <div aria-live="polite" className="flex flex-col gap-2">
          <h1 className="text-heading-l text-ink">
            {slide.title} <span className="accent">{slide.accent}</span>
          </h1>
          <p className="text-body text-ink-secondary">{slide.body}</p>
        </div>

        <div className="-my-[18px] -ml-[5px] flex" role="group" aria-label="Choose slide">
          {welcomeSlides.map((s, i) => (
            <button
              key={s.accent}
              type="button"
              aria-label={`Slide ${i + 1} of ${welcomeSlides.length}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              // 44px tall tap area, horizontal padding = the 10px gap from Figma.
              // Narrower than 44px on purpose to keep the design spacing (see PR notes).
              className="grid h-11 cursor-pointer place-items-center px-[5px]"
            >
              <span className={cn('h-2 rounded-full transition-all', i === index ? 'w-[22px] bg-ink' : 'w-2 bg-[#c9bfc4]')} />
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <Button asChild variant="outline" className="flex-1 border-action-start text-action-text">
            <Link to="/login">Login</Link>
          </Button>
          <Button asChild variant="primary" className="flex-1 bg-grad-action-reverse">
            <Link to="/login">Sign up</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}

/** Flags + chat bubbles, positioned exactly as in the 390px Figma frame */
function Collage() {
  const flag = 'absolute rounded-full object-cover shadow-float'
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <img src="/images/flag-portugal.png" alt="" className={cn(flag, 'top-24 left-12 size-[150px]')} />
      {/* Italy is three CSS stripes (handoff) */}
      <span className={cn(flag, 'top-[158px] left-[294px] flex size-28 overflow-hidden')}>
        <span className="flex-1 bg-[#009246]" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-[#ce2b37]" />
      </span>
      <img src="/images/flag-brazil.png" alt="" className={cn(flag, 'top-[284px] left-[198px] size-[70px]')} />
      <img
        src="/images/flag-canada.png"
        alt=""
        className="absolute top-[392px] left-0 h-[151px] w-[195px] rounded-r-full object-cover shadow-float"
      />
      <span className="absolute top-[410px] left-[214px] flex items-center gap-2 rounded-[18px_18px_18px_4px] bg-surface px-3.5 py-2.5 shadow-float">
        <img src="/images/avatar-welcome.png" alt="" className="size-7 rounded-full object-cover" />
        <span className="text-[13px] leading-[18px] font-semibold text-ink">Bem-vinda a BC!</span>
      </span>
      <span className="absolute top-[480px] left-[238px] rounded-[16px_16px_4px_16px] bg-ink px-3 py-2 text-[12px] leading-[17px] font-semibold text-on-dark">
        Coffee on Saturday?
      </span>
    </div>
  )
}
