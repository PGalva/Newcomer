import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { ArchPhoto } from '@/components/ui/ArchPhoto'
import { Avatar } from '@/components/ui/Avatar'
import { IconButton } from '@/components/ui/IconButton'
import { MessageBubble } from '@/components/ui/MessageBubble'
import { SharedMeetupCard } from '@/components/ui/SharedMeetupCard'
import { Toast } from '@/components/ui/Toast'
import { useChat } from '@/context/ChatContext'
import { useCommunity } from '@/context/CommunityContext'
import { useSaved } from '@/context/SavedContext'
import { clock, dayKey, dayLabel } from '@/lib/time'
import type { Conversation } from '@/mocks/chat'
import { events } from '@/mocks/events'

/*
 * 5b · One conversation: group chat (Figma 246:690), DM or meetup chat.
 * Same screen for all three; the header and the sender names change with
 * the conversation's kind. URL: /chat/:id
 */
export function ChatThreadScreen() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { getConversation, messages, send, shareMeetup, markRead } = useChat()
  const { person } = useCommunity()
  const { isEventJoined, toggleEvent } = useSaved()

  const [draft, setDraft] = useState('')
  const [sharing, setSharing] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const endRef = useRef<HTMLDivElement>(null)

  const conversation = getConversation(id)
  const list = messages(id)

  // Opening a chat (or a new message arriving while it's open) marks it read.
  // markRead is stable (useCallback in the provider), so this runs only when
  // the chat or the number of messages changes.
  useEffect(() => {
    if (conversation) markRead(id)
  }, [id, list.length, conversation, markRead])

  // Keep the newest message in view, like any messenger
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [id, list.length])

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
    send(id, text)
    setDraft('')
  }

  function share(eventId: string) {
    shareMeetup(id, eventId)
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
          const author = person(m.authorId)
          return (
            <Fragment key={m.id}>
              {newDay && (
                <p className="self-start rounded-full bg-white/60 px-3 py-1 text-tag text-ink-secondary">
                  <time dateTime={new Date(m.sentAt).toISOString()}>{dayLabel(m.sentAt)}</time>
                </p>
              )}
              {m.kind === 'text' ? (
                <MessageBubble
                  direction={m.authorId === 'me' ? 'out' : 'in'}
                  text={m.text}
                  time={clock(m.sentAt)}
                  author={{ name: author.name, avatar: author.avatar }}
                  showName={!isDM}
                />
              ) : (
                <SharedMeetup
                  eventId={m.eventId}
                  sharedBy={m.authorId === 'me' ? 'you' : author.name.split(' ')[0]!}
                  joined={isEventJoined(m.eventId)}
                  onToggleJoin={() => toggleEvent(m.eventId)}
                />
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
              {events.map((ev) => (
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
  const { person } = useCommunity()
  const event = c.eventId ? events.find((e) => e.id === c.eventId) : undefined

  let subtitle = ''
  if (c.kind === 'group') subtitle = `${c.members} members · ${c.online} online`
  if (c.kind === 'dm' && c.personId) subtitle = person(c.personId).residency
  if (c.kind === 'meetup' && event) subtitle = `Meetup chat · ${event.when} · ${event.place}`

  return (
    <header className="sticky top-0 z-10 flex items-center gap-2.5 border-b border-divider bg-page px-4 pt-4 pb-3">
      <IconButton icon="back" aria-label="Back to chats" onClick={onBack} />
      {c.kind === 'group' && <ArchPhoto size="s" src={c.photo} />}
      {c.kind === 'dm' && <Avatar name={c.title} src={c.avatar} ring="orange" size={42} />}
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

/** A meetup message: looks the event up and reuses SharedMeetupCard */
function SharedMeetup({ eventId, sharedBy, joined, onToggleJoin }: { eventId: string; sharedBy: string; joined: boolean; onToggleJoin: () => void }) {
  const ev = events.find((e) => e.id === eventId)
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
      joined={joined}
      onToggleJoin={onToggleJoin}
    />
  )
}
