import preview from '#.storybook/preview'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { DealCard } from './DealCard'

/**
 * Figma: 02 Components › Cards › DealCard (237:234)
 * Names in square brackets are placeholders from the handoff.
 */
const meta = preview.meta({
  title: 'Cards/DealCard',
  component: DealCard,
  tags: ['autodocs'],
  args: {
    name: '[Brazilian market]',
    mark: 'BR',
    kind: 'Groceries',
    offer: '10% off',
    detail: 'Pão de queijo, guaraná and farofa. 10% off with a newcomer card on Tuesdays.',
    place: 'Lower Lonsdale',
    when: 'Tuesdays',
    sharedBy: { name: 'Camilla S.' },
    confirmations: 14,
    checked: 'Nov 2026',
    saved: false,
    onToggleSave: fn(),
    onDirections: fn(),
    onSeeDeal: fn(),
  },
  argTypes: { tone: { control: 'inline-radio', options: ['peach', 'lavender', 'mint'] } },
  decorators: [
    (Story) => (
      <div className="w-[350px]">
        <Story />
      </div>
    ),
  ],
})

export const Peach = meta.story({ args: { tone: 'peach', saved: true } })
export const Lavender = meta.story({
  args: { tone: 'lavender', name: '[Phone carrier]', mark: 'PC', kind: 'Phone & internet', offer: '$15/mo', detail: 'Newcomer plan, no credit check.' },
})
export const Mint = meta.story({
  args: { tone: 'mint', name: '[Thrift store]', mark: 'TS', kind: 'Home', offer: '50% off', detail: 'Furniture half price on the first Sunday of the month.' },
})

/** Save toggles the heart; the saved list will live in app state (Phase 4) */
export const Interactive = meta.story({
  render: function InteractiveStory(args) {
    const [saved, setSaved] = useState(false)
    return <DealCard {...args} saved={saved} onToggleSave={() => setSaved((s) => !s)} />
  },
})
