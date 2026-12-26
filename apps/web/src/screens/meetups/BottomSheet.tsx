import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/*
 * Draggable bottom sheet with three snap points (handoff: peek 120 / half / full).
 * Composed only in the meetups screen, so it lives next to it.
 *
 * - Drag the handle: the sheet follows the finger, then snaps to the closest point.
 * - Tap / Enter on the handle: cycles peek → half → full (keyboard friendly).
 */
export type Snap = 'peek' | 'half' | 'full'

const NAV_CLEARANCE = 96 // space for the floating BottomNav under the sheet

function snapHeights(viewport: number): Record<Snap, number> {
  return { peek: 120 + NAV_CLEARANCE, half: 350, full: Math.max(viewport - 120, 420) }
}

type BottomSheetProps = {
  snap: Snap
  onSnapChange: (snap: Snap) => void
  label: string
  children: ReactNode
}

export function BottomSheet({ snap, onSnapChange, label, children }: BottomSheetProps) {
  const heights = snapHeights(typeof window === 'undefined' ? 844 : window.innerHeight)
  // While dragging we show a live height; null means "use the snap height"
  const [dragHeight, setDragHeight] = useState<number | null>(null)
  const start = useRef<{ y: number; height: number; moved: boolean } | null>(null)

  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = { y: e.clientY, height: heights[snap], moved: false }
  }

  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!start.current) return
    const delta = start.current.y - e.clientY
    if (Math.abs(delta) > 4) start.current.moved = true
    setDragHeight(Math.min(Math.max(start.current.height + delta, heights.peek), heights.full))
  }

  function onPointerUp() {
    const s = start.current
    start.current = null
    if (!s) return
    if (!s.moved) {
      // A tap, not a drag: cycle to the next height
      onSnapChange(snap === 'peek' ? 'half' : snap === 'half' ? 'full' : 'peek')
    } else if (dragHeight !== null) {
      const closest = (Object.keys(heights) as Snap[]).reduce((a, b) =>
        Math.abs(heights[a] - dragHeight) < Math.abs(heights[b] - dragHeight) ? a : b,
      )
      onSnapChange(closest)
    }
    setDragHeight(null)
  }

  const height = dragHeight ?? heights[snap]

  return (
    <section
      aria-label={label}
      style={{ height, paddingBottom: NAV_CLEARANCE }}
      className={cn(
        'absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-panel bg-surface shadow-[0_-6px_24px_rgba(26,26,46,0.1)]',
        dragHeight === null && 'transition-[height] duration-300 ease-out',
      )}
    >
      <button
        type="button"
        aria-label={`Resize list (now ${snap === 'peek' ? 'collapsed' : snap === 'half' ? 'half open' : 'expanded'})`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') onSnapChange(snap === 'peek' ? 'half' : 'full')
          if (e.key === 'ArrowDown') onSnapChange(snap === 'full' ? 'half' : 'peek')
        }}
        className="grid h-6 w-full shrink-0 cursor-grab touch-none place-items-center pt-2.5 active:cursor-grabbing"
      >
        <span className="h-[5px] w-10 rounded-full bg-divider" />
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-2.5">{children}</div>
    </section>
  )
}
