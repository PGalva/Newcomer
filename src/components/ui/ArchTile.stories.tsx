import preview from '#.storybook/preview'
import { ArchTile } from './ArchTile'

/**
 * Figma: 02 Components › Pattern › ArchTile (235:125)
 * Group photos are exported in Phase 3; stories show the peach placeholder.
 */
const meta = preview.meta({
  title: 'Patterns/ArchTile',
  component: ArchTile,
  tags: ['autodocs'],
  args: { name: 'BrasaNada', members: 512, to: '/chat/groups/brasanada' },
  globals: { backgrounds: { value: 'surface' } },
})

export const Default = meta.story({})

/** Chat screen: horizontal scroll of groups */
export const GroupsRow = meta.story({
  render: () => (
    <div className="flex w-[350px] gap-3 overflow-x-auto pb-2">
      <ArchTile name="BrasaNada" members={512} to="/chat/groups/brasanada" />
      <ArchTile name="Latam BC WestVan" members={248} to="/chat/groups/latam" />
      <ArchTile name="Nov 2026 arrivals" members={63} to="/chat/groups/nov-2026" />
    </div>
  ),
})
