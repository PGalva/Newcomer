import { Link, Navigate } from 'react-router'
import { LocationPill } from '@/components/ui/LocationPill'
import { Logo } from '@/components/ui/Logo'
import { useOnboarding } from '@/context/OnboardingContext'

/*
 * 2 · Survival Hub – placeholder until Phase 3b.
 * It already proves the context works: the city chosen on the previous
 * screen shows up here, and survives a page reload (localStorage).
 */
export function HubScreen() {
  const { name, city, reset } = useOnboarding()

  // Route guard: without a city there's nothing to show, so send the user back.
  // <Navigate> is the declarative version of navigate(): rendering it redirects.
  if (!city) return <Navigate to="/onboarding/location" replace />

  return (
    <main className="flex min-h-dvh flex-col gap-6 bg-grad-hub px-5 pt-4 pb-10">
      <header className="flex min-h-11 items-center justify-between">
        <Logo />
        <LocationPill city={city.name} />
      </header>
      <section className="flex flex-col items-center gap-3 pt-10 text-center">
        <p className="text-eyebrow text-eyebrow-pink">• Your first weeks in BC</p>
        <h1 className="text-heading-xl text-ink">
          {name ? `${name}, welcome` : 'Welcome'} to <span className="accent">{city.name}.</span>
        </h1>
        <p className="text-body-l text-ink-secondary">The Survival Hub arrives in Phase 3b. Reload the page: your city is still here.</p>
      </section>
      <div className="mt-auto flex flex-col items-center gap-2">
        <Link to="/onboarding/location" className="min-h-11 content-center text-label text-link">
          Change city
        </Link>
        <button type="button" onClick={reset} className="min-h-11 cursor-pointer text-label-s text-ink-muted underline">
          Reset onboarding (dev)
        </button>
      </div>
    </main>
  )
}
