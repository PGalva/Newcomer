import { cn } from '@/lib/utils'
import { Avatar } from './Avatar'

/*
 * MessageBubble · Figma 5b group chat (246:714 incoming, 246:725 outgoing)
 *   in  -> white bubble, small corner bottom-left, 24px avatar with orange ring
 *   out -> action gradient, small corner bottom-right, no avatar
 * In groups the incoming bubble also shows the sender's name (peach, Tag style).
 */
type MessageBubbleProps = {
  direction: 'in' | 'out'
  text: string
  time: string
  /** Incoming messages: who sent it. Name is shown only when showName is true (groups). */
  author?: { name: string; avatar?: string }
  showName?: boolean
  className?: string
}

export function MessageBubble({ direction, text, time, author, showName = false, className }: MessageBubbleProps) {
  if (direction === 'out') {
    return (
      <div className={cn('flex justify-end', className)}>
        <p className="flex max-w-[248px] flex-col items-end gap-1 rounded-[18px] rounded-br-[4px] bg-grad-action px-3.5 py-2.5 text-on-dark">
          <span className="self-stretch text-body break-words">{text}</span>
          {/* Time is part of the same <p> so a screen reader reads "message, 10:07" together */}
          <span className="text-[11px] leading-[14px] text-white/80">
            <span className="sr-only">You, </span>
            {time}
          </span>
        </p>
      </div>
    )
  }

  return (
    <div className={cn('flex items-end gap-2', className)}>
      <Avatar name={author?.name ?? 'Neighbour'} src={author?.avatar} ring="orange" size={24} />
      <p className="flex max-w-[258px] flex-col gap-1 rounded-[18px] rounded-bl-[4px] bg-surface px-3.5 py-2.5">
        {showName && author && <span className="text-tag text-peach-ink">{author.name}</span>}
        <span className="text-body break-words text-ink">{text}</span>
        <span className="text-[11px] leading-[14px] text-ink-muted">{time}</span>
      </p>
    </div>
  )
}
