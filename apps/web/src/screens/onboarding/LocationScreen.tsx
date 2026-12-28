import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { FieldLabel } from '@/components/ui/FieldLabel'
import { Logo } from '@/components/ui/Logo'
import { useCities } from '@/api/cities'
import { useUpdateMe } from '@/api/session'
import { useOnboarding } from '@/context/OnboardingContext'
import { cn } from '@/lib/utils'
import { arrivalOptions, type ArrivalId } from '@/mocks/onboarding'

/*
 * 1 · Location onboarding (Figma 238:86)
 *
 * Draft vs committed state: while the user is choosing, the selection lives
 * in LOCAL state (useState). Only "Continue" commits it, now to the server
 * with PATCH /me (Phase 4d-1). Leaving the screen half-way changes nothing.
 *
 * The city list comes from GET /cities; the arrival options are labels the
 * app owns (presentation), so they stay in the front.
 */
export function LocationScreen() {
  const navigate = useNavigate()
  const onboarding = useOnboarding()
  const { data: cities = [], isPending: loadingCities, isError: citiesFailed } = useCities()
  const updateMe = useUpdateMe()

  const [query, setQuery] = useState('')
  const [cityId, setCityId] = useState(onboarding.cityId ?? 'west-vancouver')
  const [arrival, setArrival] = useState<ArrivalId | null>(onboarding.arrival ?? '1-3-months')

  // Derived during render: no state for the filtered list or the selected city
  const visibleCities = cities.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
  const selected = cities.find((c) => c.id === cityId)

  const { search: SearchIcon, locate: LocateIcon, check: CheckIcon } = Icon

  function handleContinue() {
    if (!selected) return
    updateMe.mutate({ city: selected.id, arrival }, { onSuccess: () => navigate('/hub') })
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden">
      <span aria-hidden="true" className="absolute top-[70px] left-[300px] size-[120px] rounded-full bg-[#fcdcc6]" />
      <span aria-hidden="true" className="absolute top-10 left-[280px] size-10 rounded-full bg-[#e9ddff]" />

      <section className="relative flex flex-col gap-[18px] px-5 pt-4 pb-[22px]">
        <header className="flex min-h-11 items-center justify-between">
          <Logo size="large" />
          <span className="flex gap-1.5" role="img" aria-label="Step 1 of 2">
            <span className="size-2 rounded-full bg-ink" />
            <span className="size-2 rounded-full bg-[#c9bfc4]" />
          </span>
        </header>
        <div className="flex flex-col gap-2">
          <h1 className="text-heading-xl text-ink">
            Where are you <span className="accent">settling in?</span>
          </h1>
          <p className="w-[290px] text-body text-ink-secondary">We'll show checklists, alerts and people from your new city.</p>
        </div>
      </section>

      <section className="relative flex flex-1 flex-col gap-3 rounded-t-sheet bg-orange px-5 pt-6 pb-5">
        {/* Controlled input: every keystroke updates `query`, and the list re-filters */}
        <div className="relative pt-2.5">
          <label className="flex h-[52px] items-center gap-2.5 rounded-full border-[1.5px] border-white bg-glass px-[18px] focus-within:border-ink">
            <SearchIcon size={20} strokeWidth={ICON_STROKE} className="shrink-0 text-ink" aria-hidden="true" />
            <input
              id="city-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a city in BC"
              className="w-full bg-transparent text-body-l text-ink outline-none placeholder:text-ink-muted"
            />
          </label>
          <FieldLabel htmlFor="city-search" className="absolute top-0 left-[18px]">
            City
          </FieldLabel>
        </div>

        <button
          type="button"
          // Prototype: geolocation is mocked to the design's selected city
          onClick={() => setCityId('west-vancouver')}
          className="flex min-h-10 cursor-pointer items-center gap-2 self-start px-1 text-label text-ink"
        >
          <LocateIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
          Use my current location
        </button>

        <div role="radiogroup" aria-label="Cities in BC" className="flex flex-col gap-2">
          {visibleCities.map((city) => {
            const isSelected = city.id === cityId
            return (
              <button
                key={city.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setCityId(city.id)}
                className={cn(
                  'flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-full pr-2 pl-5 text-left',
                  isSelected ? 'bg-ink' : 'bg-surface',
                )}
              >
                <span className="flex min-w-0 flex-1 items-baseline gap-2 whitespace-nowrap">
                  <span className={cn('text-[15px] leading-[22px]', isSelected ? 'font-bold text-on-dark' : 'font-semibold text-ink')}>
                    {city.name}
                  </span>
                  <span className={cn('text-caption', isSelected ? 'text-on-dark-muted' : 'text-ink-secondary')}>
                    {city.newcomers.toLocaleString('en-CA')} newcomers
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn('grid size-9 shrink-0 place-items-center rounded-full', isSelected ? 'bg-orange text-ink' : 'border-[1.5px] border-radio-ring')}
                >
                  {isSelected && <CheckIcon size={16} strokeWidth={2.4} />}
                </span>
              </button>
            )
          })}
          {loadingCities && (
            <p role="status" className="px-1 text-body-s text-panel-ink">
              Loading cities…
            </p>
          )}
          {citiesFailed && (
            <p role="alert" className="px-1 text-body-s font-semibold text-ink">
              Couldn't load the cities. Check your connection and reload.
            </p>
          )}
          {!loadingCities && !citiesFailed && visibleCities.length === 0 && (
            <p className="px-1 text-body-s text-panel-ink">No city matches "{query}" yet.</p>
          )}
        </div>

        <fieldset className="flex flex-col gap-2 pt-3">
          {/* Figma bug: this FieldLabel has a fixed 60px width and the text overflows. Auto width here. */}
          <FieldLabel asChild className="mb-2">
            <legend>Arrived in BC</legend>
          </FieldLabel>
          <div role="radiogroup" aria-label="Arrived in BC" className="flex flex-wrap gap-1.5">
            {arrivalOptions.map((opt) => (
              <Chip key={opt.id} asChild tone={arrival === opt.id ? 'ink' : 'glass'} className="h-9">
                <button type="button" role="radio" aria-checked={arrival === opt.id} onClick={() => setArrival(opt.id)} className="cursor-pointer">
                  {opt.label}
                </button>
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="flex-1" />

        {updateMe.isError && (
          <p role="alert" className="text-center text-body-s font-semibold text-ink">
            Couldn't save your city. Try again.
          </p>
        )}
        <Button
          variant="primary-arrow"
          className="h-[54px] w-full bg-grad-location"
          disabled={!selected || updateMe.isPending}
          onClick={handleContinue}
        >
          {updateMe.isPending ? 'Saving…' : selected ? `Continue to ${selected.name}` : 'Choose a city'}
        </Button>
      </section>
    </main>
  )
}
