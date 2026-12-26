import preview from '#.storybook/preview'
import { EmergencyCard } from './EmergencyCard'

/**
 * Figma: 02 Components › Cards › EmergencyCard (237:237)
 * Every number is a tel: link. Check the a11y tab: white on #C9302C must pass.
 */
const meta = preview.meta({
  title: 'Cards/EmergencyCard',
  component: EmergencyCard,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-[350px]">
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({})
export const WithAddress = meta.story({ args: { address: '1450 Marine Dr, West Vancouver' } })
