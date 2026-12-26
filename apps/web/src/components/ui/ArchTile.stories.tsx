import preview from '#.storybook/preview'
import { ArchTile } from './ArchTile'

/**
 * Figma: 02 Components › Pattern › ArchTile (235:125)
 * Without a photo the tile shows the peach placeholder.
 */
const meta = preview.meta({
  title: 'Patterns/ArchTile',
  component: ArchTile,
  tags: ['autodocs'],
  args: { name: 'BrasaNada', members: 512, photo: '/images/event-seawall.jpg', to: '/chat/brasanada' },
  globals: { backgrounds: { value: 'surface' } },
})

export const Default = meta.story({})

export const NoPhoto = meta.story({ args: { photo: undefined } })

/** Chat screen: horizontal scroll of groups */
export const GroupsRow = meta.story({
  render: () => (
    <div className="flex w-[350px] gap-3 overflow-x-auto pb-2">
      <ArchTile name="BrasaNada" members={512} photo="/images/event-seawall.jpg" to="/chat/brasanada" />
      <ArchTile name="Latam BC WestVan" members={248} photo="/images/event-language.jpg" to="/chat/latam" />
      <ArchTile name="Nov 2026 arrivals" members={63} photo="/images/allora-hero.jpg" to="/chat/nov-2026" />
    </div>
  ),
})
