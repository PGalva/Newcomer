import { Logo } from '@/components/ui/Logo'

/*
 * Página temporária da Fase 1: mostra os tokens do Figma funcionando.
 * Na Fase 3 este arquivo vira o roteador com as 12 telas.
 */

const swatches = [
  { name: 'page', className: 'bg-page' },
  { name: 'surface', className: 'bg-surface' },
  { name: 'subtle', className: 'bg-subtle' },
  { name: 'dark-card', className: 'bg-dark-card' },
  { name: 'nav', className: 'bg-nav' },
  { name: 'orange', className: 'bg-orange' },
  { name: 'grad-action', className: 'bg-grad-action' },
  { name: 'grad-splash', className: 'bg-grad-splash' },
]

const pastels = [
  { name: 'Lavender', className: 'bg-lavender text-lavender-ink' },
  { name: 'Pink', className: 'bg-pink text-pink-ink' },
  { name: 'Peach', className: 'bg-peach text-peach-ink' },
  { name: 'Mint', className: 'bg-mint text-mint-ink' },
  { name: 'Violet', className: 'bg-violet text-violet-ink' },
]

function App() {
  return (
    <main className="mx-auto min-h-dvh max-w-[390px] px-5 py-8">
      <header className="flex items-center justify-between">
        <Logo />
        <Logo size="large" />
      </header>

      <section className="mt-8">
        <p className="text-eyebrow text-eyebrow-pink">• Foundations v2</p>
        <h1 className="mt-2 text-heading-xl">
          Your survival kit for <span className="accent">a calm start.</span>
        </h1>
        <p className="mt-3 text-body-l text-ink-secondary">
          Tokens do Figma ligados ao Tailwind. Se esta página parece o Figma, a Fase 1 funcionou.
        </p>
      </section>

      <section className="mt-8 rounded-card bg-surface p-4">
        <h2 className="text-title">Cores</h2>
        <ul className="mt-3 grid grid-cols-4 gap-3">
          {swatches.map((s) => (
            <li key={s.name} className="text-center">
              <div className={`h-12 rounded-tile border border-line ${s.className}`} />
              <span className="mt-1 block text-caption text-ink-muted">{s.name}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {pastels.map((p) => (
            <span key={p.name} className={`rounded-full px-3 py-1.5 text-label-s ${p.className}`}>
              {p.name}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-card bg-surface p-4">
        <h2 className="text-title">Tipografia</h2>
        <div className="mt-3 space-y-2">
          <p className="text-display">Display</p>
          <p className="text-heading-l">Heading L</p>
          <p className="text-heading-m">
            Heading M <span className="accent">accent</span>
          </p>
          <p className="text-heading-s">Heading S</p>
          <p className="text-body">Body — DM Sans 14/20</p>
          <p className="text-caption text-ink-muted">Caption 12/17</p>
        </div>
      </section>

      <section className="mt-5 grid place-items-center rounded-sheet bg-grad-splash py-10">
        <Logo size="splash" />
      </section>

      <button
        type="button"
        className="mt-5 h-[52px] w-full rounded-full bg-grad-action text-label text-white shadow-action"
      >
        Primary action
      </button>
    </main>
  )
}

export default App
