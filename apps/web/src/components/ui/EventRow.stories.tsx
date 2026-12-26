import preview from '#.storybook/preview'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { EventRow } from './EventRow'

/**
 * Figma: 02 Components › Pattern › EventRow (235:97)
 * Event photos come from the API later; without one the row shows a calendar tile.
 */
const meta = preview.meta({
  title: 'Patterns/EventRow',
  component: EventRow,
  tags: ['autodocs'],
  args: {
    title: 'Seawall walk & coffee',
    when: 'Sat 10:00 · Ambleside Park',
    category: 'Outdoor',
    going: 9,
    joined: false,
    onToggleJoin: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[350px] rounded-panel bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const NotJoined = meta.story({ args: { joined: false } })
export const Joined = meta.story({ args: { joined: true } })

/** Click Join: the state lives in the story, the count updates by itself */
export const Interactive = meta.story({
  render: function InteractiveStory(args) {
    const [joined, setJoined] = useState(false)
    return <EventRow {...args} joined={joined} onToggleJoin={() => setJoined((j) => !j)} />
  },
})

export const BottomSheetList = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <EventRow title="Seawall walk & coffee" when="Sat 10:00 · Ambleside Park" category="Outdoor" going={9} joined />
      <EventRow title="Portuguese–English language swap" when="Sat 15:00 · Dundarave Pier" category="Social" categoryTone="pink" going={6} joined={false} />
      <EventRow title="Newcomer job-search circle" when="Sun 11:00 · West Van Library" category="Networking" categoryTone="lavender" going={12} joined={false} />
    </div>
  ),
})
