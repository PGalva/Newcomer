import type { IconName } from '@/components/icons'
import type { Tint } from '@/components/ui/tints'

/** Survival Hub checklist (Figma 239:120). Content checked against official sites in late 2026. */
export type StepId = 'phone' | 'sin' | 'bank' | 'msp' | 'compass' | 'licence' | 'permit'

export type Step = {
  id: StepId
  title: string
  meta: string
  tint: Tint
  category: string
  description: string
  source: string
  needs: string[]
  link?: string
  /** Illustration for the "Next step" card; steps without art show their icon */
  art?: string
  icon: IconName
}

export const steps: Step[] = [
  {
    id: 'phone',
    title: 'Canadian phone plan',
    meta: 'Needed for every form after this · checked Oct 2026',
    tint: 'mint',
    category: 'Essentials',
    description: 'Most forms ask for a Canadian number. Prepaid plans need no credit history.',
    source: 'Checked Oct 2026 · neighbours',
    needs: ['Passport', 'Unlocked phone or a new one'],
    icon: 'phone',
  },
  {
    id: 'sin',
    title: 'Social Insurance Number',
    meta: 'Service Canada · passport + permit · checked Oct 2026',
    tint: 'pink',
    category: 'Paperwork',
    description: 'You need a SIN to work and to get paid. Apply online or at a Service Canada office.',
    source: 'Checked Oct 2026 · canada.ca',
    needs: ['Passport', 'Work or study permit', 'Proof of address (if you have one)'],
    link: 'https://www.canada.ca',
    icon: 'lock',
  },
  {
    id: 'bank',
    title: 'Bank account',
    meta: 'Ask for a newcomer package · checked Sep 2026',
    tint: 'peach',
    category: 'Money',
    description: 'Big banks offer newcomer packages with no monthly fee for the first year.',
    source: 'Checked Sep 2026 · neighbours',
    needs: ['Passport', 'Permit', 'SIN (optional to open, needed for interest)'],
    icon: 'check',
  },
  {
    id: 'msp',
    title: 'MSP & BC Services Card',
    meta: 'Health Insurance BC · checked Oct 2026',
    tint: 'lavender',
    category: 'Healthcare',
    description:
      'Coverage starts after a wait: the rest of your arrival month plus two months. Apply now and get private insurance for the gap.',
    source: 'Checked Oct 2026 · gov.bc.ca',
    needs: ['Passport', 'Permit valid for 6+ months', 'BC address'],
    link: 'https://www2.gov.bc.ca',
    art: '/images/hub-msp-card.png',
    icon: 'hub',
  },
  {
    id: 'compass',
    title: 'Compass Card',
    meta: 'SkyTrain, SeaBus & Blue Bus · checked Oct 2026',
    tint: 'mint',
    category: 'Transit',
    description: 'One card for SkyTrain, SeaBus and buses. Buy it at any station vending machine and register it online.',
    source: 'Checked Oct 2026 · compasscard.ca',
    needs: ['$6 card deposit', 'Credit or debit card to load it'],
    link: 'https://www.compasscard.ca',
    icon: 'directions',
  },
  {
    id: 'licence',
    title: 'BC Driver’s Licence',
    meta: 'ICBC · within 90 days of moving · checked Aug 2026',
    tint: 'violet',
    category: 'Driving',
    description: 'You can drive on your foreign licence for 90 days after moving. Then exchange it at ICBC.',
    source: 'Checked Aug 2026 · icbc.com',
    needs: ['Foreign licence', 'Passport', 'Permit'],
    link: 'https://www.icbc.com',
    icon: 'pin',
  },
  {
    id: 'permit',
    title: 'Study or Work Permit',
    meta: 'Keep it valid; store copies safely · checked Oct 2026',
    tint: 'peach',
    category: 'Immigration',
    description: 'Apply to extend before it expires, and keep a digital copy somewhere safe.',
    source: 'Checked Oct 2026 · canada.ca',
    needs: ['Current permit', 'Passport'],
    link: 'https://www.canada.ca',
    icon: 'calendar',
  },
]

/** Handoff: phone, SIN and bank start as done */
export const initialDone: Partial<Record<StepId, boolean>> = { phone: true, sin: true, bank: true }
