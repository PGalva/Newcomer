import preview from '#.storybook/preview'
import { Logo } from './Logo'

/**
 * Figma: 02 Components › Core › Logo (233:24)
 * 3-bar mark + "Newcomer" in DM Sans 800. Splash uses different bar colors.
 */
const meta = preview.meta({
  title: 'Core/Logo',
  component: Logo,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['default', 'large', 'splash'] },
  },
})

export const Default = meta.story({ args: { size: 'default' } })
export const Large = meta.story({ args: { size: 'large' } })
export const Splash = meta.story({
  args: { size: 'splash' },
  globals: { backgrounds: { value: 'surface' } },
})
