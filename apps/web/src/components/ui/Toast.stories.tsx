import preview from '#.storybook/preview'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from './Button'
import { Toast } from './Toast'

/**
 * Not in Figma: added during the Phase 3b review to undo unticking a checklist step.
 * Uses only existing tokens. Closes itself after 5 s.
 */
const meta = preview.meta({
  title: 'Patterns/Toast',
  component: Toast,
  tags: ['autodocs'],
  args: { message: 'Marked as not done', actionLabel: 'Undo', onAction: fn(), onClose: fn(), duration: 600000 },
})

export const WithUndo = meta.story({})

export const AutoClose = meta.story({
  render: function AutoCloseStory() {
    const [message, setMessage] = useState<string | null>(null)
    return (
      <div className="flex flex-col items-center gap-6">
        <Button size="m" onClick={() => setMessage('Marked as not done')}>
          Show toast
        </Button>
        <Toast message={message} actionLabel="Undo" onAction={() => setMessage(null)} onClose={() => setMessage(null)} />
      </div>
    )
  },
})
