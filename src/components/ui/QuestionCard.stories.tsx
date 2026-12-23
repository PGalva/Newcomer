import preview from '#.storybook/preview'
import { fn } from 'storybook/test'
import { QuestionCard } from './QuestionCard'

/**
 * Figma: 02 Components › Cards › QuestionCard (237:111)
 *
 * Hyperlocal Q&A post. The `variant` prop decides which data is required
 * (discriminated union): open the Docs tab to see the three shapes.
 */
const meta = preview.meta({
  title: 'Cards/QuestionCard',
  component: QuestionCard,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-[350px]">
        <Story />
      </div>
    ),
  ],
})

const author = { name: 'Camilla Santiago', residency: 'New resident · in BC 2 weeks' }

export const AnswerPreview = meta.story({
  args: {
    variant: 'answer',
    author,
    time: '12m',
    question: 'Do I need an appointment to get my SIN at Service Canada in North Van?',
    answerCount: 3,
    tags: [
      { label: 'Paperwork', tone: 'lavender' },
      { label: 'North Vancouver', tone: 'neutral' },
    ],
    topAnswer: {
      name: 'Arfat Shaikh',
      badge: 'Veteran · 4 yrs',
      text: 'I went without one last month. Go early and bring your passport and permit; it took me about 40 minutes.',
      helpful: 8,
    },
    onAnswer: fn(),
  },
})

export const ScamFlag = meta.story({
  args: {
    variant: 'scam',
    author: { name: 'Ho Shu Sha Yo', residency: 'New resident · in BC 1 week' },
    time: '40m',
    question: 'A landlord asked me to e-transfer the deposit before seeing the basement suite. Is this normal?',
    answerCount: 5,
    flaggedBy: 5,
    redFlagsHref: '#rental-red-flags',
    onAnswer: fn(),
  },
})

export const Meetup = meta.story({
  args: {
    variant: 'meetup',
    author: { name: 'Rafael Costa', residency: 'In BC 3 months' },
    time: '1h',
    question: 'Anyone up for a Seawall walk this Saturday? Coffee after at Ambleside.',
    answerCount: 0,
    interested: 4,
    joined: false,
    tags: [
      { label: 'Social', tone: 'pink' },
      { label: 'North Vancouver', tone: 'neutral' },
    ],
    onJoin: fn(),
  },
})
