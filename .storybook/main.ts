import { defineMain } from '@storybook/react-vite/node'

export default defineMain({
  // Every *.stories.tsx next to a component becomes a page in the catalog
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-docs', // auto-generated props tables from TypeScript types
    '@storybook/addon-a11y', // contrast / ARIA checks on every story (see ADR 0006)
  ],
  framework: '@storybook/react-vite',
})
