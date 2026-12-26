import preview from '#.storybook/preview'
import { useState } from 'react'
import { Chip, type ChipTone } from './Chip'

/**
 * Figma: 02 Components › Core › Chip (233:122)
 *
 * Pastel chips & tags. M = 30px filter chip (13px). S = 22px tag (11px bold). Ink = selected.
 */
const meta = preview.meta({
  title: 'Core/Chip',
  component: Chip,
  tags: ['autodocs'],
  args: { children: 'Paperwork' },
  argTypes: {
    tone: {
      control: 'select',
      options: ['ink', 'lavender', 'pink', 'peach', 'mint', 'violet', 'neutral', 'outline', 'glass', 'orange', 'white'],
    },
    size: { control: 'inline-radio', options: ['m', 's'] },
  },
  globals: { backgrounds: { value: 'surface' } },
})

export const Selected = meta.story({ args: { tone: 'ink' } })
export const Lavender = meta.story({ args: { tone: 'lavender' } })
export const Tag = meta.story({ args: { tone: 'mint', size: 's', children: 'Healthcare' } })
export const Glass = meta.story({
  args: { tone: 'glass' },
  globals: { backgrounds: { value: 'dark' } },
})

const tones: ChipTone[] = ['ink', 'lavender', 'pink', 'peach', 'mint', 'violet', 'neutral', 'outline', 'glass', 'orange', 'white']

/** Every tone in both sizes, on the orange panel so Glass and White are visible */
export const AllTones = meta.story({
  render: () => (
    <div className="grid max-w-[520px] grid-cols-2 gap-3 rounded-tile bg-orange p-5">
      {tones.map((tone) => (
        <div key={tone} className="flex items-center gap-3">
          <Chip tone={tone}>Paperwork</Chip>
          <Chip tone={tone} size="s">
            Paperwork
          </Chip>
        </div>
      ))}
    </div>
  ),
})

/**
 * Interactive filter row (Home feed). `asChild` turns each chip into a real
 * <button>, and `useState` remembers which one is selected.
 */
export const FilterRow = meta.story({
  render: function FilterRowStory() {
    const filters = ['All', 'Paperwork', 'Housing', 'Transit', 'Social']
    const [active, setActive] = useState('All')
    return (
      <div className="flex gap-2" role="group" aria-label="Filter questions">
        {filters.map((f) => (
          <Chip key={f} asChild tone={active === f ? 'ink' : 'white'}>
            <button type="button" aria-pressed={active === f} onClick={() => setActive(f)}>
              {f}
            </button>
          </Chip>
        ))}
      </div>
    )
  },
  globals: { backgrounds: { value: 'page' } },
})
