import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { Avatar } from '@/components/ui/Avatar'
import { Chip, type ChipTone } from '@/components/ui/Chip'
import { IconButton } from '@/components/ui/IconButton'
import { Toast } from '@/components/ui/Toast'
import { useAddAnswer, useQuestion, useToggleHelpful } from '@/api/questions'
import { useMe } from '@/api/session'
import { cn } from '@/lib/utils'
import { questionCategory } from '@/lib/look'
import { timeAgo } from '@/lib/time'
import { InlineError, InlineLoading } from '@/screens/StatusScreen'

/*
 * 3b · Question thread (Figma 245:554, "In progress" in Figma)
 *
 * The URL carries the question id: /home/questions/:id. useParams() reads
 * it, so a thread can be opened from the feed, a link, or a reload.
 * The thread comes from GET /questions/:id; the feed's copy shows first.
 */
type Sort = 'helpful' | 'recent'

export function QuestionThreadScreen() {
  const { id = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const questionId = Number(id)
  const { data: me } = useMe()
  const thread = useQuestion(questionId)
  const addAnswer = useAddAnswer(questionId)
  const toggleHelpful = useToggleHelpful()

  const [sort, setSort] = useState<Sort>('helpful')
  const [draft, setDraft] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const composerRef = useRef<HTMLInputElement>(null)

  // Coming from a card's "Answer" button: focus the composer once
  useEffect(() => {
    if ((location.state as { focusComposer?: boolean } | null)?.focusComposer) composerRef.current?.focus()
  }, [location.state])

  const question = thread.data
  if (thread.isPending) {
    return (
      <main className="flex flex-1 flex-col px-5 pt-4">
        <InlineLoading label="Loading the question…" />
      </main>
    )
  }
  if (!question) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
        <h1 className="text-heading-m text-ink">This question isn't here anymore.</h1>
        <Link to="/home" className="min-h-11 content-center text-label text-link">
          Back to the feed
        </Link>
      </main>
    )
  }

  const author = question.author
  const category = questionCategory(question.category)
  // undefined while only the feed's copy is shown (placeholderData)
  const all = question.answers ?? []
  // Sorting is derived; copy first because .sort() mutates the array
  const answers = [...all].sort((a, b) => (sort === 'helpful' ? b.helpful - a.helpful : Date.parse(a.createdAt) - Date.parse(b.createdAt)))
  const topId = [...all].sort((a, b) => b.helpful - a.helpful)[0]?.id

  function handleSend(e: FormEvent) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    addAnswer.mutate(text, {
      onSuccess: () => {
        setDraft('')
        setSort('recent') // show the new answer where you expect it
      },
      onError: () => setToast("Couldn't send your answer. Try again."),
    })
  }

  function reply(name: string) {
    setDraft(`@${name.split(' ')[0]} `)
    composerRef.current?.focus()
  }

  const { heart: HeartIcon, chat: ChatIcon, alert: AlertIcon, send: SendIcon } = Icon

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-[120px]">
      <header className="relative flex items-center justify-between">
        <IconButton icon="back" aria-label="Back to the feed" onClick={() => navigate('/home')} />
        <div className="flex flex-col items-center">
          <p className="text-title text-ink">Question</p>
          <p className="text-caption text-ink-secondary">
            {category.label}
            {question.area && ` · ${question.area}`}
          </p>
        </div>
        <IconButton icon="more" aria-label="More options" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} />
        {menuOpen && (
          <div role="menu" className="absolute top-12 right-0 z-20 flex w-48 flex-col rounded-tile bg-surface p-1 shadow-float">
            <button
              role="menuitem"
              type="button"
              className="min-h-11 cursor-pointer rounded-[12px] px-3 text-left text-label-s text-ink hover:bg-subtle"
              onClick={() => {
                void navigator.clipboard?.writeText(window.location.href)
                setMenuOpen(false)
                setToast('Link copied')
              }}
            >
              Copy link
            </button>
            <button
              role="menuitem"
              type="button"
              className="min-h-11 cursor-pointer rounded-[12px] px-3 text-left text-label-s text-peach-ink hover:bg-subtle"
              onClick={() => {
                setMenuOpen(false)
                setToast('Thanks. A moderator will review this thread.')
              }}
            >
              Report thread
            </button>
          </div>
        )}
      </header>

      <article className="flex flex-col gap-3 rounded-card bg-surface p-4">
        <div className="flex items-center gap-2.5">
          <Avatar name={author.name} src={author.avatar ?? undefined} ring="gradient" size={42} />
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="truncate text-label text-ink">{author.name}</p>
            <p className="truncate text-caption text-ink-secondary">{author.residency}</p>
          </div>
          <p className="text-caption text-ink-muted">{timeAgo(question.createdAt)}</p>
        </div>
        <h1 className="text-[17px] leading-6 font-semibold tracking-[-0.2px] text-ink">{question.text}</h1>
        <div className="flex gap-2">
          <Chip tone={category.tone} size="s">
            {category.label}
          </Chip>
          {question.area && (
            <Chip tone="neutral" size="s">
              {question.area}
            </Chip>
          )}
        </div>
      </article>

      <div className="flex items-center justify-between">
        <h2 className="text-heading-s text-ink">
          {answers.length} <span className="accent">{answers.length === 1 ? 'answer' : 'answers'}</span>
        </h2>
        {answers.length > 1 && (
          <button
            type="button"
            onClick={() => setSort((s) => (s === 'helpful' ? 'recent' : 'helpful'))}
            className="min-h-11 cursor-pointer text-label-s text-link"
            aria-label={`Sorted by ${sort === 'helpful' ? 'most helpful' : 'most recent'}. Change order`}
          >
            {sort === 'helpful' ? 'Most helpful' : 'Most recent'}
          </button>
        )}
      </div>

      {thread.isError && <InlineError what="the answers" onRetry={() => thread.refetch()} />}
      {thread.isPlaceholderData && <InlineLoading label="Loading answers…" />}
      {!thread.isPlaceholderData && answers.length === 0 && <p className="rounded-card bg-surface p-5 text-body text-ink-secondary">No answers yet. Neighbours usually reply within the hour.</p>}

      {answers.map((a) => {
        const p = a.author
        const isTop = a.id === topId && a.helpful > 0
        const liked = a.helpfulByMe
        const own = a.author.id === me?.id // the API refuses a vote on your own answer
        return (
          <article key={a.id} className={cn('flex flex-col gap-2.5 rounded-card bg-surface p-4', isTop && 'border-[1.5px] border-mint-ink')}>
            {isTop && (
              <Chip tone="mint" size="s" className="self-start">
                Top answer
              </Chip>
            )}
            <div className="flex items-center gap-2">
              <Avatar name={p.name} src={p.avatar ?? undefined} ring="none" size={24} />
              <p className="text-label-s text-ink">{p.name}</p>
              {p.badge && (
                <Chip tone={p.badge.tone as ChipTone} size="s">
                  {p.badge.label}
                </Chip>
              )}
              <span className="flex-1" />
              <p className="text-caption text-ink-muted">{timeAgo(a.createdAt)}</p>
            </div>
            <p className="text-body text-neutral-ink">{a.text}</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                aria-pressed={liked}
                aria-label={`Helpful, ${a.helpful}`}
                disabled={own}
                onClick={() => toggleHelpful.mutate({ answerId: a.id, helpful: !liked })}
                className="flex min-h-11 cursor-pointer items-center gap-1.5 text-[12px] leading-[17px] font-semibold text-ink-secondary disabled:cursor-default"
              >
                <HeartIcon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" className={cn('text-pink-ink', liked && 'fill-pink-ink')} />
                Helpful · {a.helpful}
              </button>
              <button type="button" onClick={() => reply(p.name)} className="min-h-11 cursor-pointer text-label-s text-link">
                Reply
              </button>
            </div>
          </article>
        )
      })}

      <Link to="/chat" className="flex items-center gap-2.5 rounded-nav bg-lavender px-3.5 py-3 text-body-s text-[#2e2a6b]">
        <ChatIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" className="shrink-0 text-lavender-ink" />
        Want to keep talking? Continue in private chat — they need to accept first.
      </Link>

      <button
        type="button"
        onClick={() => setToast('Thanks. A moderator will review this thread.')}
        className="flex min-h-9 cursor-pointer items-center gap-1.5 self-start text-label-s text-peach-ink"
      >
        <AlertIcon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
        Looks like a scam? Report this thread
      </button>

      {/* Fixed composer (no BottomNav on detail screens) */}
      <form
        onSubmit={handleSend}
        className="fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-[390px] items-center gap-2.5 rounded-t-[24px] bg-surface px-4 pt-3 pb-7 shadow-[0_-6px_24px_rgba(26,26,46,0.08)]"
      >
        <Avatar name={me?.name ?? 'You'} src={me?.avatar ?? undefined} ring="gradient" size={42} />
        <input
          ref={composerRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Write an answer"
          placeholder="Write an answer…"
          className="h-12 min-w-0 flex-1 rounded-full border-[1.5px] border-line-strong bg-transparent px-[18px] text-body-l text-ink outline-none placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-link"
        />
        <button
          type="submit"
          aria-label="Send answer"
          disabled={!draft.trim() || addAnswer.isPending}
          className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-grad-action-round text-on-dark disabled:opacity-50"
        >
          <SendIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
        </button>
      </form>

      <Toast className="fixed inset-x-0 bottom-28 z-30 mx-auto max-w-[390px] px-4" message={toast} onClose={closeToast} />
    </main>
  )
}
