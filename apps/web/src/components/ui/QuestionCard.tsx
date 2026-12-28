import { Link } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { cn } from '@/lib/utils'
import { Avatar } from './Avatar'
import { Button } from './Button'
import { Chip, type ChipTone } from './Chip'

/*
 * QuestionCard · Figma 237:111
 * Variant = Answer preview | Scam flag | Meetup
 *
 * Each Figma variant needs DIFFERENT data: a top answer, a scam flag count,
 * or a join action. A TypeScript "discriminated union" models that: the
 * `variant` field decides which other props are required.
 *   <QuestionCard variant="answer" topAnswer={...} />   ok
 *   <QuestionCard variant="answer" />                    compile error: topAnswer missing
 */
type Person = { name: string; avatar?: string }

/** Fields every variant shares */
export type QuestionCardBase = {
  author: Person & { residency: string }
  time: string
  question: string
  answerCount: number
  /** Thread route. Makes the whole card clickable (stretched link) */
  to?: string
  className?: string
}

type AnswerVariant = {
  variant: 'answer'
  tags: { label: string; tone: ChipTone }[]
  /** Most helpful answer so far; omitted while nobody has answered */
  topAnswer?: Person & { badge: string; text: string; helpful: number }
  onAnswer?: () => void
}

type ScamVariant = {
  variant: 'scam'
  flaggedBy: number
  redFlagsHref: string
  onAnswer?: () => void
}

type MeetupVariant = {
  variant: 'meetup'
  tags: { label: string; tone: ChipTone }[]
  /** People interested, not counting the user */
  interested: number
  joined: boolean
  onJoin?: () => void
}

export type QuestionCardProps = QuestionCardBase & (AnswerVariant | ScamVariant | MeetupVariant)

export function QuestionCard(props: QuestionCardProps) {
  const { author, time, question, answerCount, to, className } = props
  const footerLabel =
    props.variant === 'meetup'
      ? `${props.interested + (props.joined ? 1 : 0)} interested`
      : `${answerCount} ${answerCount === 1 ? 'answer' : 'answers'}`

  return (
    <article className={cn('relative flex flex-col gap-3 rounded-card bg-surface p-4', className)}>
      <header className="flex items-center gap-2.5">
        <Avatar name={author.name} src={author.avatar} ring="gradient" size={42} />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-label text-ink">{author.name}</p>
          <p className="truncate text-caption text-ink-secondary">{author.residency}</p>
        </div>
        <p className="text-caption text-ink-muted">{time}</p>
      </header>

      {to ? (
        // Stretched link: the ::after covers the whole card, so tapping anywhere
        // opens the thread. Buttons below sit above it with `relative z-10`.
        <Link to={to} className="text-body-l text-ink after:absolute after:inset-0 after:rounded-card after:content-['']">
          {question}
        </Link>
      ) : (
        <p className="text-body-l text-ink">{question}</p>
      )}

      {/* Inside each branch TypeScript knows which props exist ("narrowing") */}
      {props.variant !== 'scam' && (
        <div className="flex flex-wrap gap-2">
          {props.tags.map((t) => (
            <Chip key={t.label} tone={t.tone} size="s" className={t.tone === 'neutral' ? 'font-semibold' : undefined}>
              {t.label}
            </Chip>
          ))}
        </div>
      )}

      {props.variant === 'answer' && props.topAnswer && <TopAnswer answer={props.topAnswer} />}
      {props.variant === 'scam' && <ScamWarning flaggedBy={props.flaggedBy} href={props.redFlagsHref} />}

      <footer className="flex items-center justify-between">
        <p className="text-body-s text-ink-secondary">{footerLabel}</p>
        {props.variant === 'meetup' ? (
          <Button
            variant={props.joined ? 'outline' : 'primary-arrow'}
            size="m"
            aria-pressed={props.joined}
            onClick={props.onJoin}
            className="relative z-10"
          >
            {props.joined ? "You're in" : "I'm in"}
          </Button>
        ) : (
          <Button variant="outline" size="m" onClick={props.onAnswer} className="relative z-10">
            Answer
          </Button>
        )}
      </footer>
    </article>
  )
}

/* Small internal components: not exported, they only make QuestionCard readable */

function TopAnswer({ answer }: { answer: NonNullable<AnswerVariant['topAnswer']> }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-tile bg-subtle p-3">
      <div className="flex items-center gap-1.5">
        <Avatar name={answer.name} src={answer.avatar} ring="none" size={24} />
        <p className="text-label-s text-ink">{answer.name}</p>
        <Chip tone="mint" size="s">
          {answer.badge}
        </Chip>
      </div>
      <p className="text-body-s text-neutral-ink">{answer.text}</p>
      <p className="text-caption text-ink-secondary">Helpful · {answer.helpful}</p>
    </div>
  )
}

function ScamWarning({ flaggedBy, href }: { flaggedBy: number; href: string }) {
  const Alert = Icon.alert
  return (
    <div role="note" className="flex gap-2.5 rounded-tile bg-peach p-3">
      <Alert size={20} strokeWidth={ICON_STROKE} className="shrink-0 text-peach-strong" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-label-s text-peach-strong">Likely a scam · flagged by {flaggedBy} veterans</p>
        <p className="text-body-s text-peach-body">
          Never pay before viewing.{' '}
          <a href={href} className="relative z-10 font-bold text-peach-strong underline">
            Rental red flags
          </a>
        </p>
      </div>
    </div>
  )
}
