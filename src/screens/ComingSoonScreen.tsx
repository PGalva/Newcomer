import { Logo } from '@/components/ui/Logo'

/** Placeholder for tabs built in later phases, so the BottomNav never leads to a 404 */
export function ComingSoonScreen({ title, phase }: { title: string; phase: string }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-8 pb-[110px] text-center">
      <Logo />
      <h1 className="text-heading-m text-ink">
        {title} <span className="accent">soon.</span>
      </h1>
      <p className="text-body text-ink-secondary">This screen is built in {phase}.</p>
    </main>
  )
}
