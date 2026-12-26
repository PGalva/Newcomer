import type { ChipTone } from '@/components/ui/Chip'

/** Meetups shown on the map and in the bottom sheet (Figma 244:493). */
export type EventCategory = 'outdoor' | 'social' | 'networking'

export type MeetupEvent = {
  id: string
  cityId: string
  title: string
  when: string
  place: string
  category: EventCategory
  categoryLabel: string
  categoryTone: ChipTone
  going: number
  free: boolean
  thisWeekend: boolean
  photo?: string
  hostAvatar: string
  /** [longitude, latitude] — the order MapLibre expects */
  coordinates: [number, number]
}

export const events: MeetupEvent[] = [
  {
    id: 'walk',
    cityId: 'west-vancouver',
    title: 'Seawall walk & coffee',
    when: 'Sat 10:00',
    place: 'Ambleside Park',
    category: 'outdoor',
    categoryLabel: 'Outdoor',
    categoryTone: 'mint',
    going: 8,
    free: true,
    thisWeekend: true,
    photo: '/images/event-seawall.jpg',
    hostAvatar: '/images/avatar-arfat.png',
    coordinates: [-123.1515, 49.3262],
  },
  {
    id: 'language',
    cityId: 'west-vancouver',
    title: 'Portuguese–English language swap',
    when: 'Sat 16:00',
    place: 'Dundarave',
    category: 'social',
    categoryLabel: 'Social',
    categoryTone: 'pink',
    going: 14,
    free: true,
    thisWeekend: true,
    photo: '/images/event-language.jpg',
    hostAvatar: '/images/avatar-hoshu.png',
    coordinates: [-123.1849, 49.3346],
  },
  {
    id: 'jobs',
    cityId: 'west-vancouver',
    title: 'Newcomer job-search circle',
    when: 'Sun 11:00',
    place: 'Public library',
    category: 'networking',
    categoryLabel: 'Networking',
    categoryTone: 'lavender',
    going: 6,
    free: true,
    thisWeekend: true,
    photo: '/images/event-jobs.jpg',
    hostAvatar: '/images/avatar-marcus.png',
    coordinates: [-123.1628, 49.3291],
  },
  {
    id: 'lighthouse',
    cityId: 'west-vancouver',
    title: 'Easy walk at Lighthouse Park',
    when: 'Sat 09:00',
    place: 'Lighthouse Park',
    category: 'outdoor',
    categoryLabel: 'Outdoor',
    categoryTone: 'mint',
    going: 4,
    free: true,
    thisWeekend: true,
    hostAvatar: '/images/avatar-rafael.png',
    coordinates: [-123.2614, 49.3375],
  },
  {
    // Shared inside the BrasaNada group chat (Figma 246:728)
    id: 'picnic',
    cityId: 'west-vancouver',
    title: 'Brazilian picnic',
    when: 'Sat 13:00',
    place: 'Ambleside Park',
    category: 'outdoor',
    categoryLabel: 'Outdoor',
    categoryTone: 'mint',
    going: 18,
    free: true,
    thisWeekend: true,
    photo: '/images/event-seawall.jpg',
    // The host (Camila Souza) has no exported photo yet; the pin shows the flag
    hostAvatar: '/images/flag-brazil.png',
    coordinates: [-123.1468, 49.3248],
  },
]
