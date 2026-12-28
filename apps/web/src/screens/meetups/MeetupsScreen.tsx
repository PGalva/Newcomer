import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { Chip } from '@/components/ui/Chip'
import { EventRow } from '@/components/ui/EventRow'
import { LocationPill } from '@/components/ui/LocationPill'
import { Logo } from '@/components/ui/Logo'
import { useEvents, useToggleJoin } from '@/api/events'
import { useOnboarding } from '@/context/OnboardingContext'
import { cn } from '@/lib/utils'
import { BottomSheet, type Snap } from './BottomSheet'
import { MeetupsMap } from './MeetupsMap'

/*
 * 4 · Meetups map (Figma 244:493)
 * One list of events (GET /events, my city) feeds both the pins and the
 * sheet, so they always match. Joining is optimistic (ADR 0023).
 */
type Filter = 'weekend' | 'outdoor' | 'networking' | 'free'
const filterLabels: Record<Filter, string> = { weekend: 'This weekend', outdoor: 'Outdoor', networking: 'Networking', free: 'Free' }

export function MeetupsScreen() {
  const { city } = useOnboarding()
  const events = useEvents()
  const toggleJoin = useToggleJoin()

  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Set<Filter>>(() => new Set(['weekend']))
  const [snap, setSnap] = useState<Snap>('half')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({})

  const q = query.trim().toLowerCase()
  const categories = (['outdoor', 'networking'] as const).filter((c) => filters.has(c))
  // The API already sends only my city's meetups
  const visible = (events.data ?? []).filter(
    (e) =>
      (!filters.has('weekend') || e.thisWeekend) &&
      (!filters.has('free') || e.free) &&
      (categories.length === 0 || categories.includes(e.category as 'outdoor' | 'networking')) &&
      (!q || `${e.title} ${e.place}`.toLowerCase().includes(q)),
  )

  function toggleFilter(f: Filter) {
    // A Set is copied before changing it: React needs a new object to notice
    setFilters((prev) => {
      const next = new Set(prev)
      if (next.has(f)) next.delete(f)
      else next.add(f)
      return next
    })
  }

  function selectFromMap(id: string) {
    setSelectedId(id)
    if (snap === 'peek') setSnap('half')
  }

  // After a pin is tapped, scroll its row into view in the sheet
  useEffect(() => {
    if (selectedId) rowRefs.current[selectedId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [selectedId])

  const { back: BackIcon, search: SearchIcon } = Icon

  return (
    <main className="relative h-dvh overflow-hidden">
      {city && <MeetupsMap center={city.center} events={visible} selectedId={selectedId} onSelect={selectFromMap} />}

      <div className="relative z-10 flex flex-col gap-3 bg-page px-5 pt-4 pb-3">
        <header className="flex min-h-11 items-center justify-between">
          <Logo />
          <Link to="/home" className="flex min-h-11 items-center gap-1 text-label-s text-ink">
            <BackIcon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
            Back to feed
          </Link>
        </header>
        {city && <LocationPill city={city.name} className="self-start" />}
        <label className="flex h-[46px] items-center gap-2.5 rounded-full border-[1.5px] border-line-strong bg-page px-[18px] focus-within:outline-2 focus-within:outline-link">
          <SearchIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search meetups and places"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search meetups, places…"
            className="min-w-0 flex-1 bg-transparent text-body-l text-ink outline-none placeholder:text-ink-muted"
          />
        </label>
        <div role="group" aria-label="Filter meetups" className="flex flex-wrap gap-2">
          {(Object.keys(filterLabels) as Filter[]).map((f) => {
            const on = filters.has(f)
            return (
              <Chip key={f} asChild tone={on ? 'ink' : 'white'} className={cn('h-[34px]', !on && 'border-[1.5px] border-[#d6cbcb]')}>
                <button type="button" aria-pressed={on} onClick={() => toggleFilter(f)} className="cursor-pointer">
                  {filterLabels[f]}
                </button>
              </Chip>
            )
          })}
        </div>
      </div>

      <BottomSheet snap={snap} onSnapChange={setSnap} label="Meetups list">
        <div className="flex items-end justify-between pb-2.5">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-heading-s text-ink">
              This <span className="accent">weekend</span>
            </h1>
            <p className="text-caption text-ink-secondary">Public places only · hosts are verified</p>
          </div>
          <button type="button" onClick={() => setSnap('full')} className="min-h-11 cursor-pointer text-label-s text-ink">
            See all
          </button>
        </div>
        <ul className="flex flex-col gap-2 pb-4">
          {visible.map((ev) => (
            <li
              key={ev.id}
              ref={(el) => {
                rowRefs.current[ev.id] = el
              }}
              className={cn('rounded-tile transition-colors', ev.id === selectedId && 'bg-peach/60 ring-2 ring-orange ring-offset-2')}
            >
              <EventRow
                title={ev.title}
                when={`${ev.when} · ${ev.place}`}
                category={ev.categoryLabel}
                categoryTone={ev.categoryTone}
                going={ev.going}
                photo={ev.photo}
                joined={ev.joined}
                onToggleJoin={() => toggleJoin.mutate({ id: ev.id, join: !ev.joined })}
              />
            </li>
          ))}
          {events.isPending && (
            <li role="status" className="py-6 text-center text-body text-ink-secondary">
              Loading meetups…
            </li>
          )}
          {events.isError && (
            <li role="alert" className="flex flex-col items-center gap-2 py-6 text-center text-body text-ink">
              Couldn't load meetups.
              <button type="button" onClick={() => events.refetch()} className="min-h-11 cursor-pointer rounded-full bg-ink px-5 text-label-s text-on-dark">
                Try again
              </button>
            </li>
          )}
          {events.isSuccess && visible.length === 0 && (
            <li className="py-6 text-center text-body text-ink-secondary">No meetups match these filters{city ? ` in ${city.name}` : ''} yet.</li>
          )}
        </ul>
      </BottomSheet>
    </main>
  )
}
