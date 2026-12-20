import preview from '#.storybook/preview'
import { fn } from 'storybook/test'
import { Icon, type IconName } from '@/components/icons'
import { IconButton } from './IconButton'

/**
 * Figma: 02 Components › Core › IconButton (233:75)
 *
 * 44px circular icon button. Swap the icon with the `icon` prop.
 * `aria-label` is required by the type: try removing it in a story.
 */
const meta = preview.meta({
  title: 'Core/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  args: { icon: 'back', 'aria-label': 'Go back', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'gradient', 'glass', 'dark'] },
    icon: { control: 'select', options: Object.keys(Icon) as IconName[] },
  },
})

export const Outline = meta.story({ args: { variant: 'outline' } })
export const Gradient = meta.story({ args: { variant: 'gradient', icon: 'plus', 'aria-label': 'Add' } })
/** Glass sits on photos (Profile hero), so the story uses a dark background */
export const Glass = meta.story({
  args: { variant: 'glass' },
  globals: { backgrounds: { value: 'dark' } },
})
export const Dark = meta.story({ args: { variant: 'dark', icon: 'filter', 'aria-label': 'Filters' } })

export const AllVariants = meta.story({
  render: () => (
    <div className="flex gap-5 rounded-tile bg-surface p-4">
      <IconButton variant="outline" icon="back" aria-label="Go back" />
      <IconButton variant="gradient" icon="back" aria-label="Go back" />
      <IconButton variant="glass" icon="back" aria-label="Go back" />
      <IconButton variant="dark" icon="back" aria-label="Go back" />
    </div>
  ),
})
