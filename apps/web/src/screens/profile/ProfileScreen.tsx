import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useMe, useSignOut } from '@/api/session'
import { Icon, ICON_STROKE, type IconName } from '@/components/icons'
import { ArchPhoto } from '@/components/ui/ArchPhoto'
import { Chip, type ChipTone } from '@/components/ui/Chip'
import { IconButton } from '@/components/ui/IconButton'
import { TabsContent, UnderlineTabs } from '@/components/ui/UnderlineTabs'
import { useConversations } from '@/api/chat'
import { useDeals } from '@/api/deals'
import { useEvents } from '@/api/events'
import { useQuestions } from '@/api/questions'
import { useOnboarding } from '@/context/OnboardingContext'
import { cn } from '@/lib/utils'
import { interestTone, residencyLabel } from '@/lib/look'

/*
 * 6 · Profile (Figma 247:686)
 *
 * Nothing here is stored by the profile itself (ADR 0015). Everything comes
 * from the API, mostly through caches other screens already filled:
 *   Name, photo, bio, chips, counts -> useMe()
 *   Questions tab                   -> useQuestions({ mine: 'asked' | 'answered' })
 *   Meetups, Saved                  -> useEvents({ joined }) and useDeals (same cache as Meetups and Deals)
 *   Groups                          -> useConversations() (same cache as Chat)
 * Post a question on Home and the number here changes, with no extra code.
 */
const tabs = [
  { value: 'saved', label: 'Saved' },
  { value: 'groups', label: 'Groups' },
  { value: 'questions', label: 'Questions' },
]

export function ProfileScreen() {
  const navigate = useNavigate()
  const { name, arrival } = useOnboarding()
  // Photo, bio and country come from the signed-in account (GET /me), never
  // from the demo mock: a new account starts empty and honest.
  const { data: me } = useMe()
  const askedQuery = useQuestions({ mine: 'asked' })
  const answeredQuery = useQuestions({ mine: 'answered' })
  const joinedEvents = useEvents({ joined: true })
  const deals = useDeals()
  const conversations = useConversations()
  const [menuOpen, setMenuOpen] = useState(false)
  const signOut = useSignOut()

  // The open tab lives in the URL (?tab=groups): Chat's "See all" can link
  // straight to it, and a reload keeps it. useSearchParams reads and writes it.
  const [params, setParams] = useSearchParams()
  const tab = tabs.some((t) => t.value === params.get('tab')) ? params.get('tab')! : 'saved'

  // ---- derived from the other contexts ----
  const asked = askedQuery.data ?? []
  // A question you asked AND answered shows once, under "You asked"
  const answered = (answeredQuery.data ?? []).filter((q) => !asked.some((a) => a.id === q.id))
  const myEvents = joinedEvents.data ?? []
  const myDeals = (deals.data ?? []).filter((d) => d.savedByMe)
  const groups = (conversations.data ?? []).filter((c) => c.kind === 'group')

  const fullName = name?.trim() || 'Newcomer'
  const [first, ...rest] = fullName.split(' ')

  function goBack() {
    // React Router keeps a position counter (idx) in history.state.
    // idx 0 means this is the first page of the visit: there's nothing to go back to.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/home')
  }

  function handleSignOut() {
    // DELETE /session ends the session on the server; the cache is cleared,
    // so the next person on this browser starts from nothing
    signOut.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })
  }

  const LockIcon = Icon.lock

  return (
    <main className="flex flex-1 flex-col bg-surface pb-[110px]">
      {/* Hero: photo, glass buttons, name pill and the group mini-tiles overlapping its bottom edge */}
      <div className="relative mb-[30px] h-[330px] shrink-0">
        {me?.avatar ? (
          <img src={me.avatar} alt="" className="size-full rounded-b-panel object-cover" />
        ) : (
          // No photo yet: a gradient with the initials instead of someone else's picture
          <div aria-hidden="true" className="grid size-full place-items-center rounded-b-panel bg-grad-splash">
            <span className="font-serif text-[96px] leading-none text-ink/70 italic">{initials(fullName)}</span>
          </div>
        )}
        <IconButton variant="glass" icon="back" aria-label="Go back" onClick={goBack} className="absolute top-4 left-4" />
        <p className="absolute top-[22px] left-[70px] max-w-[248px] truncate rounded-full bg-glass-strong px-3.5 py-1 text-[20px] leading-[26px] font-bold tracking-[-0.5px] text-ink">
          {first} {rest.length > 0 && <span className="font-serif text-[21px] font-normal tracking-[-0.4px] italic">{rest.join(' ')}</span>}
        </p>
        <div className="absolute top-4 right-4">
          <IconButton variant="glass" icon="settings" aria-label="Settings" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} />
          {menuOpen && (
            <div role="menu" className="absolute top-12 right-0 z-20 flex w-52 flex-col rounded-tile bg-surface p-1 shadow-float">
              <button
                role="menuitem"
                type="button"
                onClick={() => navigate('/onboarding/location')}
                className="min-h-11 cursor-pointer rounded-[12px] px-3 text-left text-label-s text-ink hover:bg-subtle"
              >
                Change city
              </button>
              <button
                role="menuitem"
                type="button"
                onClick={handleSignOut}
                disabled={signOut.isPending}
                className="min-h-11 cursor-pointer rounded-[12px] px-3 text-left text-label-s text-ink hover:bg-subtle"
              >
                {signOut.isPending ? 'Signing out…' : 'Sign out'}
              </button>
            </div>
          )}
        </div>
        {groups.length > 0 && (
          <ul aria-label="Your groups" className="absolute top-[272px] left-[192px] flex gap-1.5 rounded-t-full rounded-b-tile bg-surface p-1.5 shadow-[0_6px_18px_rgba(26,26,46,0.12)]">
            {groups.map((g) => (
              <li key={g.id}>
                <Link to={`/chat/${g.id}`} aria-label={g.title} className="block">
                  <ArchPhoto size="m" src={g.photo ?? undefined} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section className="flex flex-col gap-3 px-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="border-b-[3px] border-orange pb-0.5 text-[16px] leading-[22px] font-extrabold tracking-[-0.2px] text-ink">{fullName}</h1>
          {arrival && (
            <span className="inline-flex h-[26px] items-center rounded-full bg-grad-residency px-3 text-[12px] leading-[18px] font-bold text-on-dark">{residencyLabel[arrival]}</span>
          )}
          {me?.country && (
            <span className="inline-flex h-[26px] items-center rounded-full bg-orange px-3 text-[12px] leading-[18px] font-semibold text-ink">{me.country}</span>
          )}
        </div>

        {me?.bio ? (
          <p className="text-[14px] leading-[21px] text-[#3f3a4a]">{me.bio}</p>
        ) : (
          <p className="text-[14px] leading-[21px] text-ink-secondary">No bio yet.</p>
        )}

        <dl className="flex rounded-nav bg-subtle py-3">
          <Stat label="Questions" value={me?.questionsCount ?? 0} />
          <Stat label="Answers" value={me?.answersCount ?? 0} className="border-x border-divider" />
          <Stat label="Meetups" value={myEvents.length} />
        </dl>

        {/* Saved with the account (PATCH /me). A new account has none, so the list is skipped */}
        {me && me.neighbourhoods.length + me.interests.length > 0 && (
          <ul aria-label="Neighbourhoods and interests" className="flex flex-wrap gap-2">
            {me.neighbourhoods.map((n) => (
              <li key={n}>
                <Chip tone="outline">{n}</Chip>
              </li>
            ))}
            {me.interests.map((label, i) => (
              <li key={label}>
                <Chip tone={interestTone(i)}>{label}</Chip>
              </li>
            ))}
          </ul>
        )}

        <UnderlineTabs
          items={tabs}
          label="Your activity"
          value={tab}
          onValueChange={(value) => setParams({ tab: value }, { replace: true })}
          listClassName="justify-center gap-7"
        >
          <TabsContent value="saved" className="flex flex-col gap-2.5 pt-3">
            {joinedEvents.isSuccess && deals.isSuccess && myEvents.length + myDeals.length === 0 && <Empty>Join a meetup or save a deal and it shows up here.</Empty>}
            {myEvents.map((e) => (
              <Row key={e.id} to="/home/meetups" icon="calendar" tone={e.categoryTone} title={e.title} subtitle={`${e.when} · ${e.place}`} />
            ))}
            {myDeals.map((d) => (
              <Row key={d.id} to="/hub/deals" icon="heart" tone={d.tone} title={d.name} subtitle={`${d.offer} · ${d.place}`} />
            ))}
          </TabsContent>

          <TabsContent value="groups" className="flex flex-col gap-2.5 pt-3">
            {groups.map((g) => (
              <Row key={g.id} to={`/chat/${g.id}`} photo={g.photo ?? undefined} title={g.title} subtitle={`${g.members} members`} />
            ))}
          </TabsContent>

          <TabsContent value="questions" className="flex flex-col gap-2.5 pt-3">
            {askedQuery.isSuccess && answeredQuery.isSuccess && asked.length + answered.length === 0 && <Empty>Questions you ask or answer on Home show up here.</Empty>}
            {asked.map((q) => (
              <Row key={q.id} to={`/home/questions/${q.id}`} icon="chat" tone="lavender" title={q.text} subtitle={`You asked · ${q.answersCount} ${q.answersCount === 1 ? 'answer' : 'answers'}`} />
            ))}
            {answered.map((q) => (
              <Row key={q.id} to={`/home/questions/${q.id}`} icon="chat" tone="mint" title={q.text} subtitle="You answered" />
            ))}
          </TabsContent>
        </UnderlineTabs>

        <p className="flex items-center gap-2 text-caption text-ink-secondary">
          <LockIcon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" className="shrink-0" />
          Public: first name, arrival month and neighbourhoods. Permit details are never shown.
        </p>
      </section>
    </main>
  )
}

function Stat({ label, value, className }: { label: string; value: number; className?: string }) {
  // <dl>: a number and its name are a term/description pair for screen readers.
  // flex-col-reverse shows the number first while the label comes first in the HTML.
  return (
    <div className={cn('flex flex-1 flex-col-reverse items-center gap-0.5', className)}>
      <dt className="text-caption text-ink-secondary">{label}</dt>
      <dd className="text-[20px] leading-[26px] font-extrabold tracking-[-0.5px] text-ink">{value}</dd>
    </div>
  )
}

const tileTone: Partial<Record<ChipTone, string>> = {
  mint: 'bg-mint text-mint-ink',
  lavender: 'bg-lavender text-lavender-ink',
  peach: 'bg-peach text-peach-ink',
  pink: 'bg-pink text-pink-ink',
}

/** Saved item row (Figma 247:748): tinted icon tile or arch photo, two lines, round chevron */
function Row({ to, icon, tone = 'mint', photo, title, subtitle }: { to: string; icon?: IconName; tone?: ChipTone; photo?: string; title: string; subtitle: string }) {
  const Glyph = icon ? Icon[icon] : null
  const Chevron = Icon['chevron-right']
  return (
    <Link to={to} className="flex items-center gap-3 rounded-[20px] border border-[#ece6e8] bg-surface p-2.5">
      {photo ? (
        <ArchPhoto size="s" src={photo} className="mx-1.5" />
      ) : (
        <span className={cn('grid size-[52px] shrink-0 place-items-center rounded-tile', tileTone[tone] ?? tileTone.mint)}>
          {Glyph && <Glyph size={22} strokeWidth={ICON_STROKE} aria-hidden="true" />}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[15px] leading-[22px] font-bold text-ink">{title}</span>
        <span className="truncate text-body-s text-ink-secondary">{subtitle}</span>
      </span>
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] border-line-strong text-ink">
        <Chevron size={16} strokeWidth={ICON_STROKE} />
      </span>
    </Link>
  )
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-[20px] bg-subtle p-4 text-body-s text-ink-secondary">{children}</p>
}

/** "Pedro Barbosa" -> "PB" */
function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}
