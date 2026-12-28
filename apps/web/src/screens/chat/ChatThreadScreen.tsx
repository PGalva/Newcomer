import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { ArchPhoto } from '@/components/ui/ArchPhoto'
import { Avatar } from '@/components/ui/Avatar'
import { IconButton } from '@/components/ui/IconButton'
import { MessageBubble } from '@/components/ui/MessageBubble'
import { SharedMeetupCard } from '@/components/ui/SharedMeetupCard'
import { Toast } from '@/components/ui/Toast'
import { useConversation, useMarkRead, useSendMessage, type Conversation } from '@/api/chat'
import { useEvent, useEvents, useToggleJoin } from '@/api/events'
import { clock, dayKey, dayLabel } from '@/lib/time'
import { InlineLoading } from '@/screens/StatusScreen'

/*
 * 5b · One conversation: group chat (Figma 246:690), DM or meetup chat.
 * Same screen for all three; the header and the sender names change with
 * the conversation's kind. URL: /chat/:id. Messages come from
 * GET /conversations/:id; sending is optimistic (api/chat.ts).
 */
export function ChatThreadScreen() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const chatId = Number(id)
  const chat = useConversation(chatId)
  const sendMessage = useSendMessage(chatId)
  // mutate is a stable function, so it's safe in the effect's dependencies
  const { mutate: markRead } = useMarkRead(chatId)
  const events = useEvents() // the share list: meetups in my city

  const [draft, setDraft] = useState('')
  const [sharing, setSharing] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const endRef = useRef<HTMLDivElement>(null)

  const conversation = chat.data
  const list = conversation?.messages ?? []

  // Opening a chat (or a new message arriving while it's open) marks it read.
  // Runs when the chat opens and when the number of messages changes.
  const loaded = Boolean(conversation)
  useEffect(() => {
    if (loaded) markRead()
  }, [chatId, list.length, loaded, markRead])

  // Keep the newest message in view, like any messenger
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [id, list.length])

  if (chat.isPending) {
    return (
      <main className="flex flex-1 flex-col p-4">
        <InlineLoading label="Loading the chat…" />
      </main>
    )
  }

  if (!conversation) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
        <h1 className="text-heading-m text-ink">This chat isn't here anymore.</h1>
        <Link to="/chat" className="min-h-11 content-center text-label text-link">
          Back to chats
        </Link>
      </main>
    )
  }

  const isDM = conversation.kind === 'dm'
  const firstName = conversation.title.split(' ')[0]

  function handleSend(e: FormEvent) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    sendMessage.mutate({ text }, { onError: () => setToast("Couldn't send. Check your connection.") })
    setDraft('')
  }

  function share(eventId: string) {
    sendMessage.mutate({ eventId }, { onError: () => setToast("Couldn't share the meetup. Try again.") })
    setSharing(false)
  }

  const { plus: PlusIcon, send: SendIcon } = Icon

  return (
    <main className="flex flex-1 flex-col">
      <ThreadHeader conversation={conversation} onBack={() => navigate('/chat')} onMembers={() => setToast('The member list arrives with accounts (back-end phase)')} />

      <section aria-label={`Messages with ${conversation.title}`} className="flex flex-1 flex-col gap-3 p-4 pb-[120px]">
        {list.map((m, i) => {
          // A day pill before the first message of each calendar day (derived while rendering)
          const newDay = i === 0 || dayKey(list[i - 1]!.sentAt) !== dayKey(m.sentAt)
          const author = m.author
          return (
            <Fragment key={m.id}>
              {newDay && (
                <p className="self-start rounded-full bg-white/60 px-3 py-1 text-tag text-ink-secondary">
                  <time dateTime={new Date(m.sentAt).toISOString()}>{dayLabel(m.sentAt)}</time>
                </p>
              )}
              {m.kind === 'text' ? (
                <MessageBubble
                  direction={m.mine ? 'out' : 'in'}
                  text={m.text}
                  time={m.pending ? 'Sending…' : clock(m.sentAt)}
                  author={{ name: author.name, avatar: author.avatar ?? undefined }}
                  showName={!isDM}
                />
              ) : (
                <SharedMeetup eventId={m.eventId} sharedBy={m.mine ? 'you' : author.name.split(' ')[0]!} />
              )}
            </Fragment>
          )
        })}
        <div ref={endRef} />
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[390px] rounded-t-[24px] bg-surface shadow-[0_-6px_24px_rgba(26,26,46,0.08)]">
        {sharing && (
          <div id="share-meetup" className="flex flex-col gap-1 border-b border-divider px-4 pt-4 pb-2">
            <p className="text-tag text-ink-secondary">Share a meetup in this chat</p>
            <ul>
              {events.data?.map((ev) => (
                <li key={ev.id}>
                  <button
                    type="button"
                    onClick={() => share(ev.id)}
                    className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-[12px] px-2 text-left hover:bg-subtle"
                  >
                    <span className="truncate text-label-s text-ink">{ev.title}</span>
                    <span className="shrink-0 text-caption text-ink-secondary">{ev.when}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <form onSubmit={handleSend} className="flex items-center gap-2.5 px-4 pt-3 pb-7">
          <button
            type="button"
            aria-label="Share a meetup"
            aria-expanded={sharing}
            aria-controls="share-meetup"
            onClick={() => setSharing((s) => !s)}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-[1.5px] border-line-strong text-ink"
          >
            <PlusIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" className={sharing ? 'rotate-45 transition-transform' : 'transition-transform'} />
          </button>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={() => setSharing(false)}
            aria-label={`Message ${conversation.title}`}
            placeholder={`Message ${isDM ? firstName : conversation.title}…`}
            className="h-12 min-w-0 flex-1 rounded-full bg-subtle px-[18px] text-body-l text-ink outline-none placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-link"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={!draft.trim()}
            className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-grad-action-round text-on-dark disabled:opacity-50"
          >
            <SendIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
          </button>
        </form>
      </div>

      <Toast className="fixed inset-x-0 bottom-28 z-30 mx-auto max-w-[390px] px-4" message={toast} onClose={closeToast} />
    </main>
  )
}

/** Header changes with the kind of chat: arch photo for groups, avatar for DMs, event photo for meetups */
function ThreadHeader({ conversation: c, onBack, onMembers }: { conversation: Conversation; onBack: () => void; onMembers: () => void }) {
  const { data: event } = useEvent(c.eventId ?? undefined)

  let subtitle = ''
  if (c.kind === 'group') subtitle = `${c.members} members`
  if (c.kind === 'dm') subtitle = c.tag ?? '' // the API puts the other person's residency in tag
  if (c.kind === 'meetup' && event) subtitle = `Meetup chat · ${event.when} · ${event.place}`

  return (
    <header className="sticky top-0 z-10 flex items-center gap-2.5 border-b border-divider bg-page px-4 pt-4 pb-3">
      <IconButton icon="back" aria-label="Back to chats" onClick={onBack} />
      {c.kind === 'group' && <ArchPhoto size="s" src={c.photo ?? undefined} />}
      {c.kind === 'dm' && <Avatar name={c.title} src={c.avatar ?? undefined} ring="orange" size={42} />}
      {c.kind === 'meetup' && (
        <span className="size-11 shrink-0 overflow-hidden rounded-[12px] border-2 border-orange bg-peach">
          {event?.photo && <img src={event.photo} alt="" className="size-full object-cover" />}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-title text-ink">{c.title}</h1>
        <p className="truncate text-caption text-ink-secondary">{subtitle}</p>
      </div>
      {c.kind === 'group' && <IconButton icon="user" aria-label="Members" onClick={onMembers} />}
      {c.kind === 'meetup' && (
        <Link
          to="/home/meetups"
          aria-label="See this meetup on the map"
          className="grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-line-strong text-ink"
        >
          <Icon.pin size={20} strokeWidth={ICON_STROKE} aria-hidden="true" />
        </Link>
      )}
    </header>
  )
}

/** A meetup message: asks the cache for the event and reuses SharedMeetupCard */
function SharedMeetup({ eventId, sharedBy }: { eventId: string; sharedBy: string }) {
  const { data: ev } = useEvent(eventId)
  const toggleJoin = useToggleJoin()
  if (!ev) return null
  return (
    <SharedMeetupCard
      sharedBy={sharedBy}
      title={ev.title}
      when={`${ev.when} · ${ev.place}`}
      category={ev.categoryLabel}
      categoryTone={ev.categoryTone}
      going={ev.going}
      photo={ev.photo}
      joined={ev.joined}
      onToggleJoin={() => toggleJoin.mutate({ id: ev.id, join: !ev.joined })}
    />
  )
}
