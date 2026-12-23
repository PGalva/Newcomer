import preview from '#.storybook/preview'
import { ArchPhoto } from './ArchPhoto'

/**
 * Figma: 5b · Group chat header (246:698) and 6 · Profile mini tiles (247:703).
 * Decorative: the group name is always written next to it, so alt="".
 */
const meta = preview.meta({
  title: 'Patterns/ArchPhoto',
  component: ArchPhoto,
  tags: ['autodocs'],
  args: { src: '/images/event-seawall.jpg', size: 's' },
  globals: { backgrounds: { value: 'surface' } },
})

export const HeaderSize = meta.story({})

export const ProfileMiniTiles = meta.story({
  render: () => (
    <div className="flex gap-1.5 rounded-t-full rounded-b-tile bg-surface p-1.5 shadow-float">
      <ArchPhoto size="m" src="/images/event-seawall.jpg" />
      <ArchPhoto size="m" src="/images/event-language.jpg" />
      <ArchPhoto size="m" src="/images/allora-hero.jpg" />
    </div>
  ),
})

/** No photo yet: peach placeholder */
export const Empty = meta.story({ args: { src: undefined } })
