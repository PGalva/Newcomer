import { useCallback, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { Chip } from '@/components/ui/Chip'
import { IconButton } from '@/components/ui/IconButton'
import { LocationPill } from '@/components/ui/LocationPill'
import { Logo } from '@/components/ui/Logo'
import { QuestionCard, type QuestionCardBase, type QuestionCardProps } from '@/components/ui/QuestionCard'
import { Toast } from '@/components/ui/Toast'
import { useEvent, useToggleJoin } from '@/api/events'
import { useOnboarding } from '@/context/OnboardingContext'
import { useAskQuestion, useQuestions, type QuestionDto } from '@/api/questions'
import { questionCategories, questionCategory, type QuestionCategory } from '@/lib/look'
import { timeAgo } from '@/lib/time'
import { InlineError, InlineLoading } from '@/screens/StatusScreen'
import { FeedTabs } from './FeedTabs'

/*
 * 3 · Home · Q&A feed (Figma 242:369)
 * Local UI state: filter, composer text, toast. Shared state: questions
 * and meetups both come from the API (useQuestions, useEvent).
 */
export function HomeScreen() {
  const navigate = useNavigate()
  const { name, city } = useOnboarding()
  const questions = useQuestions()
  const askQuestion = useAskQuestion()

  const [category, setCategory] = useState<QuestionCategory | 'all'>('all')
  const [draft, setDraft] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  // useRef: a handle to the real <input> in the DOM, so the floating "Ask"
  // button can focus it. Changing a ref does NOT re-render the screen.
  const composerRef = useRef<HTMLInputElement>(null)

  // Filtering stays in the browser: switching chips is instant, no request
  const all = questions.data ?? []
  const visible = category === 'all' ? all : all.filter((q) => q.category === category)
  const firstName = (name ?? 'there').split(' ')[0]

  function handleAsk(e: FormEvent) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) {
      composerRef.current?.focus()
      return
    }
    // New questions use the active filter as their category (Paperwork when "All")
    askQuestion.mutate(
      { text, category: category === 'all' ? 'paperwork' : category, area: city?.name },
      {
        onSuccess: (question) => {
          setDraft('')
          navigate(`/home/questions/${question.id}`)
        },
        onError: () => setToast("Couldn't post your question. Try again."),
      },
    )
  }

  function focusComposer() {
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    composerRef.current?.focus({ preventScroll: true })
  }

  const PlusIcon = Icon.plus

  return (
    <main className="flex flex-1 flex-col gap-[18px] px-5 pt-4 pb-[170px]">
      <header className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <Logo />
          {city && <LocationPill city={city.name} chevron onClick={() => navigate('/onboarding/location')} />}
        </div>
        <span className="relative">
          <IconButton icon="bell" aria-label="Notifications, 2 new" onClick={() => setToast('Notifications arrive in a later phase')} />
          <span aria-hidden="true" className="absolute top-2 left-[26px] size-[9px] rounded-full border-2 border-page bg-orange" />
        </span>
      </header>

      <h1 className="text-heading-l text-ink">
        Hi {firstName}, what do you <span className="accent">need today?</span>
      </h1>

      <FeedTabs />

      <div className="flex flex-col gap-2.5">
        <form onSubmit={handleAsk} className="flex h-[52px] items-center gap-2.5 rounded-full border-[1.5px] border-line-strong pr-1.5 pl-[18px] focus-within:outline-2 focus-within:outline-link">
          <input
            ref={composerRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Ask your neighbours"
            placeholder="Ask your neighbours anything…"
            className="min-w-0 flex-1 bg-transparent text-body-l text-ink outline-none placeholder:text-ink-muted"
          />
          <button type="submit" aria-label="Post question" disabled={askQuestion.isPending} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-grad-action-round text-on-dark">
            <PlusIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
          </button>
        </form>

        <div role="group" aria-label="Filter questions" className="flex flex-wrap gap-2">
          {questionCategories.map((c) => (
            <Chip key={c.id} asChild tone={category === c.id ? 'ink' : c.id === 'all' ? 'white' : c.tone}>
              <button type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)} className="cursor-pointer">
                {c.label}
              </button>
            </Chip>
          ))}
        </div>
      </div>

      <section aria-label="Questions" className="flex flex-col gap-[18px]">
        {questions.isPending && <InlineLoading label="Loading questions…" />}
        {questions.isError && <InlineError what="questions" onRetry={() => questions.refetch()} />}
        {visible.map((q) => (
          <FeedCard key={q.id} q={q} />
        ))}
        {questions.isSuccess && visible.length === 0 && (
          <p className="rounded-card bg-surface p-5 text-center text-body text-ink-secondary">
            No questions here yet. <span className="accent">Be the first</span> to ask.
          </p>
        )}
      </section>

      {/*
        Floating "Ask" button, fixed above the BottomNav inside the 390px column.
        The page has pb-[170px] (nav + this button) so the last card's "I'm in"
        is never hidden under it, which happens in the Figma frame.
      */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 mx-auto flex w-full max-w-[390px] justify-end px-5">
        <button
          type="button"
          onClick={focusComposer}
          className="pointer-events-auto flex h-[52px] cursor-pointer items-center gap-2 rounded-full bg-grad-action pr-[22px] pl-[18px] text-[15px] leading-[22px] font-bold text-on-dark shadow-[0_10px_24px_rgba(161,45,201,0.3)]"
        >
          <PlusIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
          Ask
        </button>
      </div>

      <Toast className="fixed inset-x-0 bottom-[160px] z-30 mx-auto max-w-[390px] px-4" message={toast} onClose={closeToast} />
    </main>
  )
}

/* Maps one Question to the right QuestionCard variant */
function FeedCard({ q }: { q: QuestionDto }) {
  const navigate = useNavigate()
  const category = questionCategory(q.category)
  const tags = [{ label: category.label, tone: category.tone }, ...(q.area ? [{ label: q.area, tone: 'neutral' as const }] : [])]
  const base = {
    author: { name: q.author.name, avatar: q.author.avatar ?? undefined, residency: q.author.residency ?? '' },
    time: timeAgo(q.createdAt),
    question: q.text,
    answerCount: q.answersCount,
    to: `/home/questions/${q.id}`,
  }
  // Router state: data passed to the next screen without putting it in the URL
  const onAnswer = () => navigate(`/home/questions/${q.id}`, { state: { focusComposer: true } })

  if (q.eventId) {
    return <MeetupFeedCard base={base} tags={tags} eventId={q.eventId} />
  }
  if (q.flaggedBy) {
    return <QuestionCard {...base} variant="scam" flaggedBy={q.flaggedBy} redFlagsHref={`/home/questions/${q.id}`} onAnswer={onAnswer} />
  }
  // The API sends the most helpful answer already chosen (topAnswer)
  const top = q.topAnswer
  return (
    <QuestionCard
      {...base}
      variant="answer"
      tags={tags}
      onAnswer={onAnswer}
      topAnswer={
        top
          ? {
              name: top.author.name,
              avatar: top.author.avatar ?? undefined,
              badge: top.author.badge?.label ?? top.author.residency ?? '',
              text: top.text,
              helpful: top.helpful,
            }
          : undefined
      }
    />
  )
}

/*
 * A question about a meetup. Its own component because it calls hooks
 * (useEvent): hooks can't sit inside an `if` in FeedCard, but a component
 * rendered inside the `if` can call them freely.
 */
function MeetupFeedCard({
  base,
  tags,
  eventId,
}: {
  base: QuestionCardBase
  tags: Extract<QuestionCardProps, { variant: 'meetup' }>['tags']
  eventId: string
}) {
  const { data: event } = useEvent(eventId)
  const toggleJoin = useToggleJoin()
  const joined = event?.joined ?? false
  return (
    <QuestionCard
      {...base}
      variant="meetup"
      tags={tags}
      interested={event?.going ?? 0}
      joined={joined}
      onJoin={() => toggleJoin.mutate({ id: eventId, join: !joined })}
    />
  )
}
