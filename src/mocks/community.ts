import type { ChipTone } from '@/components/ui/Chip'

/** Q&A feed and threads (Figma 242:369, 245:554). */
export type QuestionCategory = 'paperwork' | 'housing' | 'transit' | 'social'

export const questionCategories: { id: QuestionCategory | 'all'; label: string; tone: ChipTone }[] = [
  { id: 'all', label: 'All', tone: 'ink' },
  { id: 'paperwork', label: 'Paperwork', tone: 'lavender' },
  { id: 'housing', label: 'Housing', tone: 'peach' },
  { id: 'transit', label: 'Transit', tone: 'mint' },
  { id: 'social', label: 'Social', tone: 'pink' },
]

export type Person = { id: string; name: string; avatar?: string; residency: string; badge?: { label: string; tone: ChipTone } }

export const people = {
  me: { id: 'me', name: 'Allora Carvalho', avatar: '/images/avatar-allora.png', residency: 'New resident · in BC 3 weeks' },
  camilla: { id: 'camilla', name: 'Camilla Santiago', avatar: '/images/avatar-camilla.png', residency: 'New resident · in BC 2 weeks' },
  arfat: { id: 'arfat', name: 'Arfat Shaikh', avatar: '/images/avatar-arfat.png', residency: 'Veteran · 4 yrs', badge: { label: 'Veteran · 4 yrs', tone: 'mint' } },
  hoshu: { id: 'hoshu', name: 'Ho Shu Sha Yo', avatar: '/images/avatar-hoshu.png', residency: 'New resident · in BC 5 days', badge: { label: 'Nov 2026 arrivals', tone: 'pink' } },
  marcus: { id: 'marcus', name: 'Marcus T.', avatar: '/images/avatar-marcus.png', residency: 'Veteran · 9 yrs', badge: { label: 'Veteran · 9 yrs', tone: 'mint' } },
  rafael: { id: 'rafael', name: 'Rafael Moura', avatar: '/images/avatar-rafael.png', residency: 'In BC 1 month · Nov 2026 arrivals' },
  // Group chat members (Figma 246:690). No exported photo yet: Avatar shows initials.
  camilaSouza: { id: 'camilaSouza', name: 'Camila Souza', residency: 'In BC 2 yrs · BrasaNada' },
  luana: { id: 'luana', name: 'Luana Ribeiro', residency: 'New resident · in BC 1 week' },
  diego: { id: 'diego', name: 'Diego Ramírez', residency: 'In BC 3 yrs · Latam BC WestVan' },
} satisfies Record<string, Person>

export type Answer = { id: string; authorId: keyof typeof people | string; text: string; minutesAgo: number; helpful: number }

export type Question = {
  id: string
  authorId: keyof typeof people | string
  minutesAgo: number
  text: string
  category: QuestionCategory
  area: string
  answers: Answer[]
  /** Flagged by veterans as a likely scam */
  flaggedBy?: number
  /** A question that is really a meetup invite, linked to an event on the map */
  eventId?: string
}

export const seedQuestions: Question[] = [
  {
    id: 'sin-appointment',
    authorId: 'camilla',
    minutesAgo: 12,
    text: 'Do I need an appointment for the SIN at the North Van Service Canada office? My work permit just arrived.',
    category: 'paperwork',
    area: 'North Vancouver',
    answers: [
      { id: 'a1', authorId: 'arfat', minutesAgo: 10, helpful: 8, text: 'I went without one last month. Go early and bring your passport and permit; it took me about 40 minutes.' },
      { id: 'a2', authorId: 'hoshu', minutesAgo: 8, helpful: 3, text: 'Same here at the Lonsdale office. Ask for the printed SIN confirmation letter, the bank asked me for it.' },
      { id: 'a3', authorId: 'marcus', minutesAgo: 5, helpful: 2, text: 'You can also apply online but in person is faster. Mornings on Tuesday are the quietest.' },
    ],
  },
  {
    id: 'dundarave-listing',
    authorId: 'hoshu',
    minutesAgo: 60,
    text: 'Is this listing legit? Basement suite in Dundarave, the landlord is abroad and wants an e-transfer before I can see it.',
    category: 'housing',
    area: 'West Vancouver',
    flaggedBy: 5,
    answers: [
      { id: 'b1', authorId: 'marcus', minutesAgo: 50, helpful: 12, text: 'Classic scam. Never send money before you see the place and meet the landlord in person.' },
      { id: 'b2', authorId: 'arfat', minutesAgo: 41, helpful: 7, text: 'Report the ad on the site too. Real landlords show the suite first.' },
    ],
  },
  {
    id: 'lighthouse-walk',
    authorId: 'rafael',
    minutesAgo: 180,
    text: 'Anyone up for an easy walk at Lighthouse Park this Saturday morning? Coffee after.',
    category: 'social',
    area: 'West Vancouver',
    eventId: 'lighthouse',
    answers: [],
  },
]

/** "12m", "1h", "3h", "2d" */
export function timeAgo(minutes: number) {
  if (minutes < 60) return `${minutes}m`
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)}h`
  return `${Math.round(minutes / 1440)}d`
}
