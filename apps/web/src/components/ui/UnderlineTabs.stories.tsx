import preview from '#.storybook/preview'
import { useState } from 'react'
import { TabsContent, UnderlineTabs } from './UnderlineTabs'

/**
 * Figma: 02 Components › Core › Tab (233:161)
 *
 * Underlined text tab; active underline gradient #FF8A3D → #A12DC9.
 * Keyboard: Tab to focus the list, then ← → to move between tabs.
 */
const meta = preview.meta({
  title: 'Core/UnderlineTabs',
  component: UnderlineTabs,
  tags: ['autodocs'],
  args: {
    label: 'Feed sections',
    items: [
      { value: 'questions', label: 'Questions & help' },
      { value: 'meetups', label: 'Meetups & buddies' },
    ],
    defaultValue: 'questions',
  },
  globals: { backgrounds: { value: 'surface' } },
})

/** Home feed tabs (uncontrolled: the component remembers the active tab) */
export const HomeFeed = meta.story({})

/** Deals screen tabs */
export const Deals = meta.story({
  args: {
    label: 'Deal types',
    items: [
      { value: 'deals', label: 'Deals' },
      { value: 'stores', label: 'Stores' },
      { value: 'tips', label: 'Tips' },
    ],
    defaultValue: 'deals',
  },
})

/** Controlled: the parent owns the state and renders the matching panel */
export const Controlled = meta.story({
  render: function ControlledStory() {
    const [tab, setTab] = useState('saved')
    return (
      <div className="w-[350px]">
        <UnderlineTabs
          label="Profile sections"
          value={tab}
          onValueChange={setTab}
          items={[
            { value: 'saved', label: 'Saved' },
            { value: 'groups', label: 'Groups' },
            { value: 'questions', label: 'Questions' },
          ]}
        >
          <TabsContent value="saved" className="pt-4 text-body">Saved deals and answers</TabsContent>
          <TabsContent value="groups" className="pt-4 text-body">Your groups</TabsContent>
          <TabsContent value="questions" className="pt-4 text-body">Questions you asked</TabsContent>
        </UnderlineTabs>
        <p className="mt-4 text-caption text-ink-muted">Parent state: "{tab}"</p>
      </div>
    )
  },
})
