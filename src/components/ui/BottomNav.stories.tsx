import preview from '#.storybook/preview'
import { BottomNav } from './BottomNav'

/**
 * Figma: 02 Components › Core › BottomNav (233:228)
 *
 * Floating black pill nav (radius 18), 4 tabs, orange triangle under the active tab.
 * Each story starts the router on a different URL: that's what makes a tab active.
 */
const meta = preview.meta({
  title: 'Core/BottomNav',
  component: BottomNav,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-[390px] px-4 py-5">
        <Story />
      </div>
    ),
  ],
})

const at = (path: string) => ({ router: { initialEntries: [path] } })

export const Home = meta.story({ parameters: at('/home') })
export const Hub = meta.story({ parameters: at('/hub') })
export const Chat = meta.story({ parameters: at('/chat') })
export const Profile = meta.story({ parameters: at('/profile') })
