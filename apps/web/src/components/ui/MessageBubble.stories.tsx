import preview from '#.storybook/preview'
import { MessageBubble } from './MessageBubble'

/**
 * Figma: 03 Flows › 5b · Group chat · BrasaNada (246:690)
 * Camila Souza and Luana Ribeiro have no exported photo yet, so the Avatar shows initials.
 */
const meta = preview.meta({
  title: 'Patterns/MessageBubble',
  component: MessageBubble,
  tags: ['autodocs'],
  args: {
    direction: 'in',
    text: 'Gente, quem topa um piquenique brasileiro no sábado?',
    time: '10:02',
    author: { name: 'Camila Souza' },
    showName: true,
  },
  decorators: [
    (Story) => (
      <div className="w-[358px] bg-page p-4">
        <Story />
      </div>
    ),
  ],
})

export const IncomingInGroup = meta.story({})

/** Direct messages: no name, the header already says who it is */
export const IncomingInDM = meta.story({
  args: { text: 'Sure! Bring your passport and the permit letter.', author: { name: 'Arfat Shaikh', avatar: '/images/avatar-arfat.png' }, showName: false },
})

export const Outgoing = meta.story({ args: { direction: 'out', text: 'Bem-vindos! levo o pão de queijo', time: '10:07' } })

/** Long words must wrap inside the bubble instead of overflowing */
export const LongText = meta.story({
  args: { text: 'Here is the link: https://www.canada.ca/en/employment-social-development/services/sin.html' },
})
