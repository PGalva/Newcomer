import preview from '#.storybook/preview'
import { fn } from 'storybook/test'
import { Button } from './Button'

/**
 * Figma: 02 Components › Core › Button (233:60)
 *
 * Pill buttons. Primary = action gradient #C94A0E → #A12DC9 with white text;
 * Primary Arrow adds the white ↗ circle. Min height 44.
 */
const meta = preview.meta({
  title: 'Core/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Continue', onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: ['primary-arrow', 'primary', 'outline', 'white'] },
    size: { control: 'inline-radio', options: ['l', 'm'] },
  },
  globals: { backgrounds: { value: 'surface' } },
})

export const PrimaryArrow = meta.story({ args: { variant: 'primary-arrow' } })
export const Primary = meta.story({ args: { variant: 'primary' } })
export const Outline = meta.story({ args: { variant: 'outline' } })
export const White = meta.story({
  args: { variant: 'white' },
  globals: { backgrounds: { value: 'page' } },
})

/** Full-width CTA: in the screens the arrow sits at the end of the bar */
export const FullWidth = meta.story({
  args: { variant: 'primary-arrow', className: 'w-[350px]', children: 'Continue to West Vancouver' },
})

/** Every Figma variant, same order as the component set */
export const AllVariants = meta.story({
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      {(['primary-arrow', 'primary', 'outline', 'white'] as const).map((variant) =>
        (['l', 'm'] as const).map((size) => (
          <Button key={variant + size} variant={variant} size={size}>
            Continue
          </Button>
        )),
      )}
    </div>
  ),
  globals: { backgrounds: { value: 'page' } },
})
