/** Mock data for the onboarding screens (replaced by the API in the back-end phase). */

/** center: [longitude, latitude] used by the meetups map */
export type City = { id: string; name: string; newcomers: number; center: [number, number] }

export const cities: City[] = [
  { id: 'vancouver', name: 'Vancouver', newcomers: 1240, center: [-123.1207, 49.2827] },
  { id: 'west-vancouver', name: 'West Vancouver', newcomers: 186, center: [-123.19, 49.333] },
  { id: 'north-vancouver', name: 'North Vancouver', newcomers: 412, center: [-123.0728, 49.3200] },
  { id: 'abbotsford', name: 'Abbotsford', newcomers: 298, center: [-122.3045, 49.0504] },
]

export const arrivalOptions = [
  { id: 'not-yet', label: 'Not yet' },
  { id: 'this-month', label: 'This month' },
  { id: '1-3-months', label: '1–3 months' },
  { id: '3-12-months', label: '3–12 months' },
  { id: 'over-a-year', label: 'Over a year' },
] as const

export type ArrivalId = (typeof arrivalOptions)[number]['id']

export const welcomeSlides = [
  {
    title: 'Get to meet new people in your',
    accent: 'new home.',
    body: 'Neighbours who arrived just like you, a few weeks or a few years ago.',
  },
  {
    title: 'Your first weeks,',
    accent: 'step by step.',
    body: 'Phone, SIN, bank, health card: a checklist checked by people who just did it.',
  },
  {
    title: 'Ask the people who have',
    accent: 'been there.',
    body: 'Real answers from neighbours, and scams flagged before they reach you.',
  },
]
