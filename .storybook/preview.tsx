import { definePreview } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import '../src/index.css' // design tokens + Tailwind, same as the app

export default definePreview({
  addons: [],
  // Components that render <NavLink> need a router around them, even in isolation
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: {
    layout: 'centered',
    backgrounds: {
      options: {
        page: { name: 'Page', value: '#F4ECE9' },
        surface: { name: 'Surface', value: '#FFFFFF' },
        dark: { name: 'Dark card', value: '#1E1F3A' },
      },
    },
    a11y: { test: 'todo' },
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
  },
  initialGlobals: { backgrounds: { value: 'page' } },
})
