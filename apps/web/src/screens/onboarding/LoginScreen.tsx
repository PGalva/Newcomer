import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { PillField } from '@/components/ui/PillField'
import { useOnboarding } from '@/context/OnboardingContext'

/*
 * 0c · Login (Figma 238:50)
 * No back end yet: submitting saves the name in the onboarding context
 * and moves on to Location.
 *
 * The inputs are UNCONTROLLED (no useState per field). We only need the
 * values once, on submit, so we read them from the form with FormData.
 * Controlled inputs are worth it when the UI reacts while typing
 * (live validation, search-as-you-type: see LocationScreen).
 */
export function LoginScreen() {
  const navigate = useNavigate()
  const { name, setName } = useOnboarding()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // stop the browser from reloading the page
    const data = new FormData(event.currentTarget)
    const typedName = String(data.get('name') ?? '').trim()
    if (typedName) setName(typedName)
    navigate('/onboarding/location')
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <div className="flex h-[336px] shrink-0 flex-col items-center gap-[18px] px-4 pt-4">
        <header className="flex w-full items-center justify-between">
          <IconButton icon="back" aria-label="Back to welcome" onClick={() => navigate('/welcome')} />
          <h1 className="text-heading-s text-ink">
            Welcome <span className="accent">back</span>
          </h1>
          <span className="size-11" aria-hidden="true" />
        </header>
        <img src="/images/login-illustration.png" alt="" className="h-[250px] w-[280px] object-cover mix-blend-multiply" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-1 flex-col items-center gap-[18px] rounded-t-sheet bg-orange px-7 pt-[30px] pb-6"
      >
        <PillField label="Name" name="name" autoComplete="name" placeholder="Your name" defaultValue={name ?? ''} className="w-full" />
        <PillField label="Mobile" name="mobile" type="tel" autoComplete="tel" placeholder="+1 604 555 0142" className="w-full" />

        <div className="flex w-full items-center gap-3 px-2 py-1" aria-hidden="true">
          <span className="h-px flex-1 bg-panel-line" />
          <span className="text-title text-panel-ink">or</span>
          <span className="h-px flex-1 bg-panel-line" />
        </div>

        <PillField label="e-Mail" name="email" type="email" autoComplete="email" placeholder="name@gmail.com" className="w-full" />

        <Button type="submit" variant="primary" className="h-[50px] w-[200px] border-[1.5px] border-white bg-grad-action-reverse">
          Login
        </Button>

        <p className="text-body-s text-panel-ink">
          New here?{' '}
          <button type="button" onClick={() => navigate('/onboarding/location')} className="cursor-pointer font-extrabold text-ink underline">
            Create an account
          </button>
        </p>
      </form>
    </main>
  )
}
