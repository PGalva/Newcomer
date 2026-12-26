import preview from '#.storybook/preview'
import { Avatar } from './Avatar'

/**
 * Figma: 02 Components › Core › Avatar (233:153)
 *
 * Round photo avatar. Gradient ring (#FF8A3D → #C04CFD) in feeds, orange ring in chat.
 * Photos are exported from Figma in Phase 3; until then stories show the fallback initials,
 * which is also exactly what users see when a photo fails to load.
 */
const meta = preview.meta({
  title: 'Core/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: { name: 'Allora Carvalho' },
  argTypes: {
    ring: { control: 'inline-radio', options: ['gradient', 'orange', 'none'] },
    size: { control: 'inline-radio', options: [24, 42, 52] },
  },
  globals: { backgrounds: { value: 'surface' } },
})

export const Gradient = meta.story({ args: { ring: 'gradient', size: 52 } })
export const Orange = meta.story({ args: { ring: 'orange', size: 42, name: 'Camilla Rossi' } })
export const NoRing = meta.story({ args: { ring: 'none', size: 42, name: 'Rafael' } })
/** A broken URL falls back to initials instead of a broken-image icon */
export const BrokenImage = meta.story({ args: { src: '/does-not-exist.png', size: 52 } })

export const AllVariants = meta.story({
  render: () => (
    <div className="grid grid-cols-3 items-center justify-items-center gap-5">
      {(['gradient', 'orange', 'none'] as const).map((ring) =>
        ([24, 42, 52] as const).map((size) => <Avatar key={ring + size} name="Allora Carvalho" ring={ring} size={size} />),
      )}
    </div>
  ),
})
