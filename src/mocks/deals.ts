/** Deals shared by neighbours (Figma 240:223). Names in brackets are placeholders from the handoff. */
export type DealCategory = 'groceries' | 'phone' | 'home' | 'health'

export const dealCategories: { id: DealCategory | 'all'; label: string; tone: 'ink' | 'peach' | 'lavender' | 'mint' | 'pink' }[] = [
  { id: 'all', label: 'All', tone: 'ink' },
  { id: 'groceries', label: 'Groceries', tone: 'peach' },
  { id: 'phone', label: 'Phone & internet', tone: 'lavender' },
  { id: 'home', label: 'Home', tone: 'mint' },
  { id: 'health', label: 'Health', tone: 'pink' },
]

export type Deal = {
  id: string
  category: DealCategory
  tone: 'peach' | 'lavender' | 'mint'
  name: string
  mark: string
  kind: string
  offer: string
  detail: string
  place: string
  when: string
  sharedBy: { name: string; avatar?: string }
  confirmations: number
  checked: string
}

export const deals: Deal[] = [
  {
    id: 'market',
    category: 'groceries',
    tone: 'peach',
    name: '[Brazilian market]',
    mark: 'BR',
    kind: 'Groceries',
    offer: '10% off',
    detail: 'Pão de queijo, farofa, guaraná. Show the app at checkout on Tuesdays for 10% off.',
    place: 'Lower Lonsdale',
    when: 'Tuesdays',
    sharedBy: { name: 'Camilla S.', avatar: '/images/avatar-camilla.png' },
    confirmations: 14,
    checked: 'Nov 2026',
  },
  {
    id: 'carrier',
    category: 'phone',
    tone: 'lavender',
    name: '[Phone carrier] newcomer plan',
    mark: 'SIM',
    kind: 'Phone',
    offer: 'No credit check',
    detail: 'Prepaid plan with no credit history needed. Ask for the newcomer offer in store and bring your passport.',
    place: 'Park Royal',
    when: 'Until Dec 31',
    sharedBy: { name: 'Arfat S.', avatar: '/images/avatar-arfat.png' },
    confirmations: 9,
    checked: 'Nov 2026',
  },
  {
    id: 'thrift',
    category: 'home',
    tone: 'mint',
    name: '[Thrift store]',
    mark: 'TH',
    kind: 'Home',
    offer: '50% Mondays',
    detail: 'Half price on furniture and kitchen things every Monday. Good for setting up a first apartment.',
    place: 'Ambleside',
    when: 'Mondays',
    sharedBy: { name: 'Marcus T.', avatar: '/images/avatar-marcus.png' },
    confirmations: 21,
    checked: 'Oct 2026',
  },
]
