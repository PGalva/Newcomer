import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { Avatar } from './Avatar'

/*
 * ChatRow · Figma 235:122 (Unread = Yes | No)
 * Conversation row: 52px avatar with orange ring, name + tag, last message
 * (1 line, ellipsis), time and unread badge.
 *
 * Figma's "Unread" variant is derived here: unread = unreadCount > 0.
 * One source of truth (the number) instead of two props that could disagree.
 */
type ChatRowProps = {
  name: string
  tag?: string
  lastMessage: string
  time: string
  unreadCount?: number
  avatar?: string
  /** Route of the conversation; the whole row becomes a link */
  to: string
  className?: string
}

export function ChatRow({ name, tag, lastMessage, time, unreadCount = 0, avatar, to, className }: ChatRowProps) {
  const unread = unreadCount > 0
  return (
    <Link to={to} className={cn('flex h-[70px] items-center gap-3 rounded-tile', className)}>
      <Avatar name={name} src={avatar} ring="orange" size={52} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="truncate text-[15px] leading-[22px] font-bold text-ink">{name}</span>
          {tag && <span className="text-[11px] leading-[14px] font-semibold text-ink-secondary">{tag}</span>}
        </span>
        <span className={cn('truncate text-body-s', unread ? 'text-ink' : 'text-ink-secondary')}>{lastMessage}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="text-caption text-ink-muted">{time}</span>
        {unread && (
          <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-tag text-on-dark">
            {unreadCount}
            <span className="sr-only"> unread messages</span>
          </span>
        )}
      </span>
    </Link>
  )
}
