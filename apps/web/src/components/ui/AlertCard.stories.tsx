import preview from '#.storybook/preview'
import { AlertCard } from './AlertCard'

/**
 * Figma: 02 Components › Pattern › AlertCard (235:72)
 * Used in the Hub "Watch out" section.
 */
const meta = preview.meta({
  title: 'Patterns/AlertCard',
  component: AlertCard,
  tags: ['autodocs'],
  argTypes: { tone: { control: 'inline-radio', options: ['peach', 'pink'] } },
  decorators: [
    (Story) => (
      <div className="w-[350px]">
        <Story />
      </div>
    ),
  ],
})

export const RentalScams = meta.story({
  args: { tone: 'peach', category: 'Housing', title: 'Rental scams', body: 'Never send a deposit before viewing in person.' },
})

export const IdAtBars = meta.story({
  args: { tone: 'pink', category: 'Going out', title: 'ID at bars', body: 'Bars ask for two pieces of ID. Your passport counts as one.' },
})
