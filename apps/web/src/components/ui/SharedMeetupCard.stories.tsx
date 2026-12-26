import preview from '#.storybook/preview'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { SharedMeetupCard } from './SharedMeetupCard'

/** Figma: 03 Flows › 5b · Group chat › Shared meetup (246:728) */
const meta = preview.meta({
  title: 'Patterns/SharedMeetupCard',
  component: SharedMeetupCard,
  tags: ['autodocs'],
  args: {
    sharedBy: 'Camila',
    title: 'Brazilian picnic',
    when: 'Sat 13:00 · Ambleside Park',
    category: 'Outdoor',
    going: 18,
    joined: false,
    photo: '/images/event-seawall.jpg',
    onToggleJoin: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[358px] bg-page p-4">
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({})

export const Joined = meta.story({ args: { joined: true } })

/** Click Join: the count includes you (19 going) */
export const Interactive = meta.story({
  render: (args) => {
    const [joined, setJoined] = useState(false)
    return <SharedMeetupCard {...args} joined={joined} onToggleJoin={() => setJoined((j) => !j)} />
  },
})
