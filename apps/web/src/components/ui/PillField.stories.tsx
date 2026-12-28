import preview from '#.storybook/preview'
import { useState } from 'react'
import { FieldLabel } from './FieldLabel'
import { PillField } from './PillField'

/**
 * Figma: 02 Components › Core › FieldLabel · Field (233:123 · 233:125)
 *
 * Only used on the orange panel (Login, Location onboarding).
 */
const meta = preview.meta({
  title: 'Core/PillField',
  component: PillField,
  tags: ['autodocs'],
  args: { label: 'Name', placeholder: 'Your name', defaultValue: 'Allora Swift' },
  decorators: [
    (Story) => (
      <div className="w-[390px] rounded-sheet bg-orange px-7 py-8">
        <Story />
      </div>
    ),
  ],
})

export const Filled = meta.story({})
export const Empty = meta.story({ args: { label: 'Mobile', defaultValue: undefined, placeholder: '+1 604 000 0000', type: 'tel' } })

export const LabelOnly = meta.story({
  render: () => <FieldLabel>Name</FieldLabel>,
})

/**
 * Controlled input: React state owns the value (`value` + `onChange`),
 * so the screen can read it, validate it, or send it to the back end.
 */
export const Controlled = meta.story({
  render: function ControlledStory() {
    const [email, setEmail] = useState('')
    return (
      <div className="space-y-3">
        <PillField label="e-Mail" type="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <p className="text-caption text-ink">State: "{email}"</p>
      </div>
    )
  },
})

/**
 * Validation message from the API (a 422's details). The input gets
 * aria-invalid and aria-describedby, so screen readers read the message.
 */
export const WithError = meta.story({
  args: { label: 'Password', type: 'password', defaultValue: 'short', error: 'Password is too short (minimum is 8 characters)' },
})
