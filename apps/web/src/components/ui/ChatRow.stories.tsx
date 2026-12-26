import preview from '#.storybook/preview'
import { ChatRow } from './ChatRow'

/**
 * Figma: 02 Components › Pattern › ChatRow (235:122)
 * The row is a link (`to`); the unread badge is derived from `unreadCount`.
 */
const meta = preview.meta({
  title: 'Patterns/ChatRow',
  component: ChatRow,
  tags: ['autodocs'],
  args: {
    name: 'Arfat Shaikh',
    tag: 'Veteran · 4 yrs',
    lastMessage: 'Sure! Bring your passport and the permit letter.',
    time: '18m',
    to: '/chat/arfat',
  },
  decorators: [
    (Story) => (
      <div className="w-[350px]">
        <Story />
      </div>
    ),
  ],
})

export const Unread = meta.story({ args: { unreadCount: 2 } })
export const Read = meta.story({ args: { unreadCount: 0 } })

export const Inbox = meta.story({
  render: () => (
    <div className="flex flex-col">
      <ChatRow name="Arfat Shaikh" tag="Veteran · 4 yrs" lastMessage="Sure! Bring your passport and the permit letter." time="18m" unreadCount={2} to="/chat/arfat" />
      <ChatRow name="Camilla Santiago" tag="New resident" lastMessage="Thanks for the tip about the MSP form!" time="1h" to="/chat/camilla" />
      <ChatRow name="Seawall walk · Sat" tag="Event · 9" lastMessage="Rafael: see you at the pier at 10" time="2h" unreadCount={5} to="/chat/seawall" />
      <ChatRow name="Ho Shu Sha Yo" lastMessage="Is the Compass card cheaper online?" time="Mon" to="/chat/hoshu" />
    </div>
  ),
})
