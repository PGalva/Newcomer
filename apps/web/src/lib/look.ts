import type { IconName } from '@/components/icons'
import type { ChipTone } from '@/components/ui/Chip'
import type { Tint } from '@/components/ui/tints'
import type { ArrivalId } from '@/mocks/onboarding'

/*
 * How content LOOKS, kept in the web app (ADR 0018).
 *
 * The API sends content: titles, offers, dates, a category or a slug. Colour,
 * icon and illustration are design decisions, so they live here, keyed by
 * that slug or category. A designer can recolour a step without a migration,
 * and an unknown slug from the server still renders with a fallback.
 */

// ---- Survival Hub checklist (Figma 239:120) ---------------------------------
type StepLook = { tint: Tint; icon: IconName; art?: string }

const stepLooks: Record<string, StepLook> = {
  phone: { tint: 'mint', icon: 'phone' },
  sin: { tint: 'pink', icon: 'lock' },
  bank: { tint: 'peach', icon: 'check' },
  msp: { tint: 'lavender', icon: 'hub', art: '/images/hub-msp-card.png' },
  compass: { tint: 'mint', icon: 'directions' },
  licence: { tint: 'violet', icon: 'pin' },
  permit: { tint: 'peach', icon: 'calendar' },
}

export const stepLook = (slug: string): StepLook => stepLooks[slug] ?? { tint: 'lavender', icon: 'check' }

// ---- Deals (Figma 240:176) ------------------------------------------------
export type DealCategory = 'groceries' | 'phone' | 'home' | 'health'
type DealTone = 'peach' | 'lavender' | 'mint'

export const dealCategories: { id: DealCategory | 'all'; label: string; tone: ChipTone }[] = [
  { id: 'all', label: 'All', tone: 'ink' },
  { id: 'groceries', label: 'Groceries', tone: 'peach' },
  { id: 'phone', label: 'Phone & internet', tone: 'lavender' },
  { id: 'home', label: 'Home', tone: 'mint' },
  { id: 'health', label: 'Health', tone: 'pink' },
]

// The card hero only has three tints: health shares peach
const dealLooks: Record<string, { tone: DealTone; kind: string }> = {
  groceries: { tone: 'peach', kind: 'Groceries' },
  phone: { tone: 'lavender', kind: 'Phone' },
  home: { tone: 'mint', kind: 'Home' },
  health: { tone: 'peach', kind: 'Health' },
}

export const dealLook = (category: string) => dealLooks[category] ?? { tone: 'peach' as const, kind: 'Other' }

// ---- Q&A (Figma 242:369) ----------------------------------------------------
export type QuestionCategory = 'paperwork' | 'housing' | 'transit' | 'social'

export const questionCategories: { id: QuestionCategory | 'all'; label: string; tone: ChipTone }[] = [
  { id: 'all', label: 'All', tone: 'ink' },
  { id: 'paperwork', label: 'Paperwork', tone: 'lavender' },
  { id: 'housing', label: 'Housing', tone: 'peach' },
  { id: 'transit', label: 'Transit', tone: 'mint' },
  { id: 'social', label: 'Social', tone: 'pink' },
]

export const questionCategory = (id: string) => questionCategories.find((c) => c.id === id) ?? { id, label: 'Other', tone: 'neutral' as ChipTone }

// ---- Profile (Figma 247:686) -------------------------------------------------
/** The residency chip, from the arrival answer in onboarding */
export const residencyLabel: Record<ArrivalId, string> = {
  'not-yet': 'Arriving soon',
  'this-month': 'New resident · this month',
  '1-3-months': 'New resident · 1–3 months',
  '3-12-months': 'In BC 3–12 months',
  'over-a-year': 'Veteran · 1 yr+',
}

// Interest chips: colours cycle in order
const interestTones: ChipTone[] = ['mint', 'peach', 'lavender', 'pink']
export const interestTone = (index: number) => interestTones[index % interestTones.length]!

// ---- Meetups (Figma 244:493) ----------------------------------------------
export type EventCategory = 'outdoor' | 'social' | 'networking'

const eventLooks: Record<string, { label: string; tone: ChipTone }> = {
  outdoor: { label: 'Outdoor', tone: 'mint' },
  social: { label: 'Social', tone: 'pink' },
  networking: { label: 'Networking', tone: 'lavender' },
}

export const eventLook = (category: string) => eventLooks[category] ?? { label: 'Meetup', tone: 'mint' as const }

/*
 * "Sat 10:00", always in Vancouver time: the meetup happens there, so a
 * newcomer still in São Paulo sees the time they'll actually show up.
 */
const whenFormat = new Intl.DateTimeFormat('en-CA', {
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'America/Vancouver',
})

export function formatWhen(iso: string) {
  const parts = Object.fromEntries(whenFormat.formatToParts(new Date(iso)).map((p) => [p.type, p.value]))
  return `${parts.weekday} ${parts.hour}:${parts.minute}`
}
