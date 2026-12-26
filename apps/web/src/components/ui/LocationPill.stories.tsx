import preview from '#.storybook/preview'
import { fn } from 'storybook/test'
import { LocationPill } from './LocationPill'

/**
 * Figma: 02 Components › Core › LocationPill (233:35)
 *
 * Current city with live dot. Tapping opens the city selector.
 * The visual height is 22px; the tap area is 44px (invisible ::after).
 */
const meta = preview.meta({
  title: 'Core/LocationPill',
  component: LocationPill,
  tags: ['autodocs'],
  args: { city: 'West Vancouver', onClick: fn() },
  globals: { backgrounds: { value: 'surface' } },
})

export const Default = meta.story({})
export const WithChevron = meta.story({ args: { chevron: true } })
/** Outline shows the real (invisible) 44px tap area */
export const TapArea = meta.story({
  args: { chevron: true, className: 'after:outline after:outline-1 after:outline-dashed after:outline-link/40' },
})
