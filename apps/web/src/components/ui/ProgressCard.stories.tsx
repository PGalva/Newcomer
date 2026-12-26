import preview from '#.storybook/preview'
import { ProgressCard } from './ProgressCard'

/**
 * Figma: 02 Components › Cards › ProgressCard (237:260)
 *
 * Drag the `done` control: the ring is computed from props on every render.
 */
const meta = preview.meta({
  title: 'Cards/ProgressCard',
  component: ProgressCard,
  tags: ['autodocs'],
  args: { done: 3, total: 7 },
  argTypes: { done: { control: { type: 'range', min: 0, max: 7, step: 1 } } },
  decorators: [
    (Story) => (
      <div className="w-[350px]">
        <Story />
      </div>
    ),
  ],
})

export const ThreeOfSeven = meta.story({})
export const JustStarted = meta.story({ args: { done: 0 } })
export const AllDone = meta.story({ args: { done: 7, subtitle: 'You are set for your first weeks.' } })
