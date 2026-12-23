/** Chat & groups (Figma 246:580) and the group chat (Figma 246:690). Replaced by the API in the back-end phase. */

export type ChatKind = 'dm' | 'group' | 'meetup'

export type Conversation = {
  id: string
  kind: ChatKind
  title: string
  /** Small grey label next to the name in the list ("Veteran · 4 yrs", "Meetup chat") */
  tag?: string
  /** Round avatar in the list and DM header */
  avatar?: string
  /** Arch photo for groups (tiles, header, profile) */
  photo?: string
  /** DM: the other person */
  personId?: string
  /** Meetup chat: the event it belongs to */
  eventId?: string
  members?: number
  online?: number
}

/*
 * A message is a discriminated union, like the QuestionCard variants:
 * `kind` decides which other fields exist. A "meetup" message has an
 * eventId and no text, and TypeScript won't let us mix them up.
 */
type MessageBase = { id: string; authorId: string; sentAt: number }
export type ChatMessage = (MessageBase & { kind: 'text'; text: string }) | (MessageBase & { kind: 'meetup'; eventId: string })

export const groups: Conversation[] = [
  { id: 'brasanada', kind: 'group', title: 'BrasaNada', photo: '/images/event-seawall.jpg', members: 512, online: 12 },
  { id: 'latam', kind: 'group', title: 'Latam BC WestVan', photo: '/images/event-language.jpg', members: 248, online: 7 },
  { id: 'nov-2026', kind: 'group', title: 'Nov 2026 arrivals', photo: '/images/allora-hero.jpg', members: 63, online: 4 },
]

export const conversations: Conversation[] = [
  ...groups,
  { id: 'arfat', kind: 'dm', title: 'Arfat Shaikh', tag: 'Veteran · 4 yrs', personId: 'arfat', avatar: '/images/avatar-arfat.png' },
  { id: 'camilla', kind: 'dm', title: 'Camilla Santiago', tag: 'In BC 2 weeks', personId: 'camilla', avatar: '/images/avatar-camilla.png' },
  { id: 'seawall', kind: 'meetup', title: 'Seawall walk · Sat', tag: 'Meetup chat', eventId: 'walk', avatar: '/images/avatar-marcus.png' },
  { id: 'hoshu', kind: 'dm', title: 'Ho Shu Sha Yo', tag: 'Nov 2026 arrivals', personId: 'hoshu', avatar: '/images/avatar-hoshu.png' },
]

// Seed times are "minutes before the first visit". They become real
// timestamps once, then live in localStorage like any message.
const first = Date.now()
const ago = (minutes: number) => first - minutes * 60_000

let n = 0
const text = (authorId: string, minutes: number, body: string): ChatMessage => ({ id: `seed-${++n}`, kind: 'text', authorId, sentAt: ago(minutes), text: body })

export const seedMessages: Record<string, ChatMessage[]> = {
  brasanada: [
    text('camilaSouza', 62, 'Gente, quem topa um piquenique brasileiro no sábado?'),
    text('luana', 59, 'Eu vou! Primeira vez que encontro a galera daqui'),
    text('me', 57, 'Bem-vindos! levo o pão de queijo'),
    { id: 'seed-picnic', kind: 'meetup', authorId: 'camilaSouza', sentAt: ago(56), eventId: 'picnic' },
  ],
  latam: [
    text('diego', 300, '¿Alguien sabe dónde cambiar la licencia de conducir?'),
    text('arfat', 290, 'ICBC on Marine Drive. Book online first, the line is long.'),
  ],
  'nov-2026': [
    text('rafael', 1500, 'Anyone else still waiting for their Compass card?'),
    text('hoshu', 1490, 'Got mine at London Drugs, took two minutes.'),
  ],
  arfat: [
    text('me', 25, "Hi Arfat! I'm going to Service Canada tomorrow for my SIN. Can I ask you a few things?"),
    text('arfat', 20, 'Of course, happy to help.'),
    text('arfat', 18, 'Sure! Bring your passport and the permit letter.'),
  ],
  camilla: [
    text('camilla', 75, 'Welcome to West Van! I arrived two weeks ago too.'),
    text('me', 68, 'Thank you! Still figuring out the buses'),
    text('camilla', 60, 'Let me know if you need something'),
  ],
  seawall: [
    text('arfat', 205, 'See you all on Saturday!'),
    text('hoshu', 200, 'Can I bring a friend?'),
    text('arfat', 196, 'Of course, the more the better.'),
    text('rafael', 190, "I'll be five minutes late"),
    text('marcus', 180, 'Meeting by the concession stand'),
  ],
  hoshu: [
    text('me', 4330, "Day three and it hasn't stopped raining"),
    text('hoshu', 4320, 'Haha same, the rain is something else'),
  ],
}

/** How many of the latest messages start unread (Figma: Arfat 2, Seawall walk 5) */
const seedUnread: Record<string, number> = { arfat: 2, seawall: 5 }

/*
 * We don't store "unread: 2". We store WHEN each chat was last read, and
 * count the messages from other people that came after it (derived state).
 * Reading a chat is then one update: readAt = now.
 */
export const seedReadAt: Record<string, number> = Object.fromEntries(
  Object.entries(seedMessages).map(([id, messages]) => {
    const unread = seedUnread[id] ?? 0
    const fromOthers = messages.filter((m) => m.authorId !== 'me')
    const firstUnread = fromOthers[fromOthers.length - unread]
    return [id, unread > 0 && firstUnread ? firstUnread.sentAt - 1 : first]
  }),
)
