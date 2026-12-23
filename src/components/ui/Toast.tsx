import { useEffect } from 'react'
import { cn } from '@/lib/utils'

/*
 * Toast · not in Figma (added in Phase 3b review: undo for unticking a step).
 * Built only from existing tokens: ink pill, white text, orange action.
 *
 * It closes itself after `duration` ms. The timer restarts whenever a new
 * message arrives, because `message` is in the effect's dependency list.
 */
type ToastProps = {
  message: string | null
  actionLabel?: string
  onAction?: () => void
  onClose: () => void
  duration?: number
  className?: string
}

export function Toast({ message, actionLabel, onAction, onClose, duration = 5000, className }: ToastProps) {
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(onClose, duration)
    return () => window.clearTimeout(timer) // a new message or unmount cancels the old timer
  }, [message, duration, onClose])

  return (
    // role="status" + aria-live: screen readers announce the message without moving focus.
    // The region is always in the DOM so the announcement works the first time.
    <div role="status" aria-live="polite" className={cn('pointer-events-none flex justify-center', className)}>
      {message && (
        <div className="pointer-events-auto flex min-h-12 items-center gap-3 rounded-full bg-ink py-1 pr-1 pl-5 text-body-s text-on-dark shadow-nav">
          <span>{message}</span>
          {actionLabel && onAction && (
            <button type="button" onClick={onAction} className="min-h-10 cursor-pointer rounded-full px-4 text-label-s text-orange">
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
