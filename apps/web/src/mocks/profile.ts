import type { ChipTone } from '@/components/ui/Chip'
import type { ArrivalId } from './onboarding'

/*
 * Profile details the onboarding doesn't ask for yet (Figma 247:686).
 * Everything else on the profile (name, arrival, stats, saved items) is
 * read from the contexts. Replaced by the user's account in the back-end phase.
 */
export const profileDetails = {
  country: 'Brazil',
  bio: "Hi guys, I'm a new student in West Vancouver. Looking for hiking buddies and tips on a first job here.",
  neighbourhoods: ['Ambleside', 'Dundarave'],
  interests: [
    { label: 'Hiking', tone: 'mint' },
    { label: 'Job search', tone: 'peach' },
    { label: 'Português · English', tone: 'lavender' },
  ] satisfies { label: string; tone: ChipTone }[],
}

/** The residency chip, from the arrival answer in onboarding */
export const residencyLabel: Record<ArrivalId, string> = {
  'not-yet': 'Arriving soon',
  'this-month': 'New resident · this month',
  '1-3-months': 'New resident · 1–3 months',
  '3-12-months': 'In BC 3–12 months',
  'over-a-year': 'Veteran · 1 yr+',
}
