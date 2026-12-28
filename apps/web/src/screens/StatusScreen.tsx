import { Logo } from '@/components/ui/Logo'

/*
 * Full-screen states while the app asks the server something it can't
 * render without (who is signed in). Screens that can show partial content
 * render their own smaller loading state instead.
 */
export function LoadingScreen({ label = 'Loading…' }: { label?: string }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-grad-splash">
      <Logo size="large" />
      {/* role=status + aria-live: screen readers hear "Loading…" without moving focus */}
      <p role="status" aria-live="polite" className="text-label-s text-ink/85">
        {label}
      </p>
    </main>
  )
}

export function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-8 text-center">
      <h1 className="text-heading-m text-ink">We can't reach Newcomer right now.</h1>
      <p className="text-body text-ink-secondary">Check your connection, then try again.</p>
      <button type="button" onClick={onRetry} className="min-h-11 cursor-pointer rounded-full bg-ink px-6 text-label text-on-dark">
        Try again
      </button>
    </main>
  )
}

/*
 * The same two states, sized for one section of a screen (the Hub's
 * checklist, the deals list). The rest of the screen stays usable.
 */
export function InlineLoading({ label }: { label: string }) {
  return (
    <p role="status" aria-live="polite" className="rounded-card border border-line bg-surface p-4 text-body text-ink-secondary">
      {label}
    </p>
  )
}

export function InlineError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface p-4">
      <p className="text-body text-ink">Couldn't load {what}.</p>
      <button type="button" onClick={onRetry} className="min-h-11 shrink-0 cursor-pointer rounded-full bg-ink px-5 text-label-s text-on-dark">
        Try again
      </button>
    </div>
  )
}
