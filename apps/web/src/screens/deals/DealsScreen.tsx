import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { DealCard } from '@/components/ui/DealCard'
import { IconButton } from '@/components/ui/IconButton'
import { LocationPill } from '@/components/ui/LocationPill'
import { TabsContent, UnderlineTabs } from '@/components/ui/UnderlineTabs'
import { useDeals, useToggleSave } from '@/api/deals'
import { useOnboarding } from '@/context/OnboardingContext'
import { dealCategories, type DealCategory } from '@/lib/look'
import { InlineError, InlineLoading } from '@/screens/StatusScreen'

/*
 * 7 · Stores, discounts & tips (Figma 240:176)
 *
 * Local UI state (search text, tab, category) stays in this screen: nobody
 * else needs it. Deals and the heart come from the API (useDeals), the same
 * cache the Profile's "Saved" tab reads, so both always agree.
 */
export function DealsScreen() {
  const navigate = useNavigate()
  const { city } = useOnboarding()
  const deals = useDeals()
  const toggleSave = useToggleSave()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<DealCategory | 'all'>('all')

  // Derived: filter by category, then by search text
  const q = query.trim().toLowerCase()
  const visible = (deals.data ?? []).filter(
    (d) =>
      (category === 'all' || d.category === category) &&
      (!q || [d.name, d.kind, d.detail, d.place].some((field) => field.toLowerCase().includes(q))),
  )

  const { search: SearchIcon, filter: FilterIcon } = Icon

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-[110px]">
      <header className="flex items-center justify-between">
        <IconButton icon="back" aria-label="Back to Survival Hub" onClick={() => navigate('/hub')} />
        {city && <LocationPill city={city.name} />}
        <IconButton
          icon="plus"
          variant="gradient"
          aria-label="Share a deal"
          onClick={() => document.getElementById('share-deal')?.scrollIntoView({ behavior: 'smooth' })}
        />
      </header>

      <section className="flex flex-col gap-1.5">
        <p className="text-eyebrow text-eyebrow-pink">• Shared by your neighbours</p>
        <h1 className="text-heading-l text-ink">
          Save money like <span className="accent">a local.</span>
        </h1>
        <p className="text-body text-ink-secondary">Stores, discounts and tips posted and confirmed by people who live here.</p>
      </section>

      <div className="flex h-[50px] items-center gap-2.5 rounded-full border-[1.5px] border-line-strong pr-1.5 pl-[18px] focus-within:outline-2 focus-within:outline-link">
        <SearchIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" className="shrink-0" />
        <input
          type="search"
          aria-label="Search deals"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Groceries, phone plan, furniture…"
          className="min-w-0 flex-1 bg-transparent text-body-l text-ink outline-none placeholder:text-ink-muted"
        />
        <button type="button" aria-label="Filters" className="grid size-[38px] shrink-0 cursor-pointer place-items-center rounded-full bg-ink text-on-dark">
          <FilterIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
        </button>
      </div>

      <UnderlineTabs
        label="Kind of post"
        listClassName="border-b border-divider"
        defaultValue="deals"
        className="flex flex-col gap-4"
        items={[
          { value: 'deals', label: 'Deals' },
          { value: 'stores', label: 'Stores' },
          { value: 'tips', label: 'Tips' },
        ]}
      >
        <TabsContent value="deals" className="flex flex-col gap-4">
          <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
            {dealCategories.map((c) => (
              <Chip key={c.id} asChild tone={category === c.id ? 'ink' : c.id === 'all' ? 'white' : c.tone}>
                <button type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)} className="cursor-pointer">
                  {c.label}
                </button>
              </Chip>
            ))}
          </div>

          <div className="flex flex-col gap-3.5">
            {deals.isPending && <InlineLoading label="Loading deals near you…" />}
            {deals.isError && <InlineError what="deals" onRetry={() => deals.refetch()} />}
            {visible.map(({ savedByMe, ...d }) => (
              <DealCard key={d.id} {...d} saved={savedByMe} onToggleSave={() => toggleSave.mutate({ id: d.id, save: !savedByMe })} />
            ))}
            {deals.isSuccess && visible.length === 0 && (
              <p className="rounded-card bg-surface p-5 text-center text-body text-ink-secondary">
                No deals here yet. <span className="accent">Know one?</span> Share it below.
              </p>
            )}
          </div>
        </TabsContent>
        <TabsContent value="stores" className="rounded-card bg-surface p-5 text-body text-ink-secondary">
          Store guides from neighbours are coming soon.
        </TabsContent>
        <TabsContent value="tips" className="rounded-card bg-surface p-5 text-body text-ink-secondary">
          Money-saving tips are coming soon.
        </TabsContent>
      </UnderlineTabs>

      <section id="share-deal" aria-labelledby="share-title" className="flex scroll-mt-4 flex-col items-start gap-2 rounded-card bg-dark-card p-[18px]">
        <p className="text-eyebrow text-eyebrow-indigo">Know a good one?</p>
        <h2 id="share-title" className="text-[18px] leading-[23px] font-semibold tracking-[-0.2px] text-on-dark">
          Share a store, discount or tip with newcomers near you.
        </h2>
        <p className="text-caption text-on-dark-muted">Posts show after 2 neighbours confirm them. Paid ads and referral links aren't allowed.</p>
        <Button variant="white" size="m" className="mt-1">
          Share something
        </Button>
      </section>
    </main>
  )
}
