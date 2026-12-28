import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Icon, ICON_STROKE } from '@/components/icons'
import { ArchTile } from '@/components/ui/ArchTile'
import { ChatRow } from '@/components/ui/ChatRow'
import { IconButton } from '@/components/ui/IconButton'
import { LocationPill } from '@/components/ui/LocationPill'
import { Toast } from '@/components/ui/Toast'
import { useConversations, type ChatMessage, type Conversation } from '@/api/chat'
import { useOnboarding } from '@/context/OnboardingContext'
import { shortAgo } from '@/lib/time'
import { InlineError, InlineLoading } from '@/screens/StatusScreen'

/*
 * 5 · Chat & groups (Figma 246:580)
 * GET /conversations sends the rows already ordered, each with its last
 * message and unread count. The screen only turns them into labels.
 */
export function ChatListScreen() {
  const navigate = useNavigate()
  const { city } = useOnboarding()
  const conversations = useConversations()

  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const all = conversations.data ?? []
  const groups = all.filter((c) => c.kind === 'group')
  const chats = all.filter((c) => c.kind !== 'group')

  /** "Marcus: Meeting by…" in group chats, "You: …" for your own messages */
  function preview(c: Conversation, m: ChatMessage | null) {
    if (!m) return 'No messages yet'
    const body = m.kind === 'text' ? m.text : 'Shared a meetup'
    if (m.mine) return `You: ${body}`
    if (c.kind === 'dm') return body
    return `${m.author.name.split(' ')[0]}: ${body}`
  }

  const LockIcon = Icon.lock

  return (
    <main className="flex flex-1 flex-col gap-3.5 pt-4 pb-[110px]">
      <header className="flex items-center justify-between px-5">
        {city && <LocationPill city={city.name} onClick={() => navigate('/onboarding/location')} />}
        <IconButton icon="pen" aria-label="New message" onClick={() => setToast('New chats open once accounts exist (back-end phase)')} />
      </header>

      <section aria-labelledby="groups-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between px-5">
          <h1 id="groups-title" className="text-[26px] leading-[30px] font-bold tracking-[-0.8px] text-ink">
            Groups
          </h1>
          {/* -my-3 py-3: a 44px tap target that doesn't push the title row taller than Figma's */}
          <Link to="/profile?tab=groups" className="-my-3 py-3 text-label-s text-ink">
            See all
          </Link>
        </div>
        <ul className="flex gap-2.5 overflow-x-auto px-5 pb-1">
          {groups.map((g) => (
            <li key={g.id}>
              <ArchTile name={g.title} members={g.members} photo={g.photo ?? undefined} to={`/chat/${g.id}`} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-5 flex items-center gap-3 rounded-nav bg-lavender px-3.5 py-2.5">
        <LockIcon size={20} strokeWidth={ICON_STROKE} aria-hidden="true" className="shrink-0 text-lavender-ink" />
        <p className="flex-1 text-body-s text-[#2e2a6b]">2 message requests. New people can't message you until you accept.</p>
        <button
          type="button"
          onClick={() => setToast('Message requests arrive with accounts (back-end phase)')}
          className="min-h-11 shrink-0 cursor-pointer text-label-s text-ink"
        >
          Review
        </button>
      </div>

      <section aria-label="Conversations" className="px-5">
        {conversations.isPending && <InlineLoading label="Loading your chats…" />}
        {conversations.isError && <InlineError what="your chats" onRetry={() => conversations.refetch()} />}
        {conversations.isSuccess && all.length === 0 && (
          <p className="rounded-card bg-surface p-5 text-center text-body text-ink-secondary">
            No chats yet. <span className="accent">Join a meetup</span> or answer a question to meet your neighbours.
          </p>
        )}
        <ul>
          {chats.map((c) => {
            const m = c.lastMessage
            return (
              <li key={c.id}>
                <ChatRow
                  to={`/chat/${c.id}`}
                  name={c.title}
                  tag={c.tag ?? undefined}
                  avatar={c.avatar ?? undefined}
                  lastMessage={preview(c, m)}
                  time={m ? shortAgo(m.sentAt) : ''}
                  unreadCount={c.unreadCount}
                />
              </li>
            )
          })}
        </ul>
      </section>

      <Toast className="fixed inset-x-0 bottom-28 z-30 mx-auto max-w-[390px] px-4" message={toast} onClose={closeToast} />
    </main>
  )
}
