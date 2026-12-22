import preview from '#.storybook/preview'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { StepRow, type StepState } from './StepRow'
import type { Tint } from './tints'

/**
 * Figma: 02 Components › Pattern › StepRow (235:59)
 *
 * Survival Hub checklist row: tinted number tile, title + meta, status
 * (Done gradient check · Next orange ring · Todo grey ring). Tap toggles done.
 */
const meta = preview.meta({
  title: 'Patterns/StepRow',
  component: StepRow,
  tags: ['autodocs'],
  args: {
    number: '01',
    title: 'Canadian phone plan',
    meta: 'Needed for every form after this · checked Oct 2026',
    onToggle: fn(),
  },
  argTypes: {
    state: { control: 'inline-radio', options: ['done', 'next', 'todo'] },
    tint: { control: 'inline-radio', options: ['mint', 'pink', 'peach', 'lavender', 'violet'] },
  },
  decorators: [
    (Story) => (
      <div className="w-[350px]">
        <Story />
      </div>
    ),
  ],
})

export const Done = meta.story({ args: { state: 'done' } })
export const Next = meta.story({ args: { state: 'next', number: '04', title: 'MSP & BC Services Card', tint: 'lavender' } })
export const Todo = meta.story({ args: { state: 'todo', number: '05', title: 'Compass card', tint: 'mint' } })

/**
 * The real Hub checklist. The PARENT owns which steps are done, and derives
 * "next" as the first step that isn't done. Click the rows.
 */
export const Checklist = meta.story({
  render: function ChecklistStory() {
    const steps: { id: string; title: string; meta: string; tint: Tint }[] = [
      { id: 'phone', title: 'Canadian phone plan', meta: 'Needed for every form after this', tint: 'mint' },
      { id: 'sin', title: 'Social Insurance Number', meta: 'Service Canada · bring passport + permit', tint: 'pink' },
      { id: 'bank', title: 'Bank account', meta: 'Most banks have newcomer packages', tint: 'peach' },
      { id: 'msp', title: 'MSP & BC Services Card', meta: 'Health coverage · apply online', tint: 'lavender' },
      { id: 'compass', title: 'Compass card', meta: 'Transit · any SkyTrain station', tint: 'mint' },
    ]
    const [done, setDone] = useState<Record<string, boolean>>({ phone: true, sin: true, bank: true })
    const nextId = steps.find((s) => !done[s.id])?.id

    return (
      <div className="flex flex-col gap-2.5">
        {steps.map((s, i) => {
          const state: StepState = done[s.id] ? 'done' : s.id === nextId ? 'next' : 'todo'
          return (
            <StepRow
              key={s.id}
              number={String(i + 1).padStart(2, '0')}
              title={s.title}
              meta={s.meta}
              tint={s.tint}
              state={state}
              onToggle={() => setDone((prev) => ({ ...prev, [s.id]: !prev[s.id] }))}
            />
          )
        })}
      </div>
    )
  },
})
