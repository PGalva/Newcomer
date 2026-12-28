import type { FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { useSignIn, useSignUp, type Me } from '@/api/session'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { PillField } from '@/components/ui/PillField'
import { ApiError } from '@/lib/api'

/*
 * 0c · Login (Figma 238:50), now talking to the API (Phase 4d-1, ADR 0022).
 *
 * Two modes on one screen, kept in the URL so links and Back work:
 *   /login              sign in   -> POST /session
 *   /login?mode=signup  sign up   -> POST /users (then Location picks the city)
 *
 * Changes vs Figma: the "Mobile" field and the "or" divider are gone. The
 * API signs in with email + password (ADR 0019); SMS codes would need a
 * provider and a second step. A password field takes their place.
 *
 * The inputs stay UNCONTROLLED (read once on submit with FormData). The
 * request itself lives in a TanStack Query mutation, which gives us
 * isPending (to disable the button) and error (to show what went wrong).
 */
export function LoginScreen() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const signingUp = params.get('mode') === 'signup'

  const signIn = useSignIn()
  const signUp = useSignUp()
  const mutation = signingUp ? signUp : signIn

  // Where RequireAuth was taking us before it sent us here, if anywhere
  const from = (location.state as { from?: string } | null)?.from

  function goOn(me: Me) {
    if (!me.city) navigate('/onboarding/location', { replace: true })
    else navigate(from ?? '/hub', { replace: true })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // stop the browser from reloading the page
    const data = new FormData(event.currentTarget)
    const emailAddress = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')

    if (signingUp) {
      signUp.mutate({ name: String(data.get('name') ?? '').trim(), emailAddress, password }, { onSuccess: goOn })
    } else {
      signIn.mutate({ emailAddress, password }, { onSuccess: goOn })
    }
  }

  function switchMode() {
    signIn.reset()
    signUp.reset()
    setParams(signingUp ? {} : { mode: 'signup' }, { replace: true })
  }

  // Field errors come from the API's 422 details; anything else is one message
  const error = mutation.error instanceof ApiError ? mutation.error : null
  const fieldError = (field: string) => error?.details[field]?.[0]
  const formError = error && Object.keys(error.details).length === 0 ? error.message : mutation.error && !error ? "Can't reach Newcomer. Try again." : null

  return (
    <main className="flex min-h-dvh flex-col">
      <div className="flex h-[336px] shrink-0 flex-col items-center gap-[18px] px-4 pt-4">
        <header className="flex w-full items-center justify-between">
          <IconButton icon="back" aria-label="Back to welcome" onClick={() => navigate('/welcome')} />
          <h1 className="text-heading-s text-ink">
            {signingUp ? (
              <>
                Join <span className="accent">Newcomer</span>
              </>
            ) : (
              <>
                Welcome <span className="accent">back</span>
              </>
            )}
          </h1>
          <span className="size-11" aria-hidden="true" />
        </header>
        <img src="/images/login-illustration.png" alt="" className="h-[250px] w-[280px] object-cover mix-blend-multiply" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-1 flex-col items-center gap-[18px] rounded-t-sheet bg-orange px-7 pt-[30px] pb-6"
      >
        {signingUp && (
          <PillField label="Name" name="name" autoComplete="name" placeholder="Your name" required error={fieldError('name')} className="w-full" />
        )}
        <PillField
          label="e-Mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@gmail.com"
          required
          error={fieldError('email_address')}
          className="w-full"
        />
        <PillField
          label="Password"
          name="password"
          type="password"
          // Tells password managers whether to fill a saved one or suggest a new one
          autoComplete={signingUp ? 'new-password' : 'current-password'}
          placeholder={signingUp ? 'At least 8 characters' : 'Your password'}
          minLength={signingUp ? 8 : undefined}
          required
          error={fieldError('password')}
          className="w-full"
        />

        {/* role=alert: announced as soon as it appears */}
        {formError && (
          <p role="alert" className="text-center text-body-s font-semibold text-ink">
            {formError}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          disabled={mutation.isPending}
          className="h-[50px] w-[200px] border-[1.5px] border-white bg-grad-action-reverse"
        >
          {mutation.isPending ? (signingUp ? 'Creating…' : 'Signing in…') : signingUp ? 'Create account' : 'Login'}
        </Button>

        <p className="text-body-s text-panel-ink">
          {signingUp ? 'Already have an account?' : 'New here?'}{' '}
          <button type="button" onClick={switchMode} className="min-h-11 cursor-pointer font-extrabold text-ink underline">
            {signingUp ? 'Log in' : 'Create an account'}
          </button>
        </p>

        {import.meta.env.DEV && !signingUp && (
          // Only in development (Vite removes this block from production builds)
          <p className="text-caption text-panel-ink">Demo: allora@newcomer.test · newcomer-demo</p>
        )}
      </form>
    </main>
  )
}
