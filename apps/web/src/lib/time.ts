/*
 * Time labels for chat. Messages store a timestamp (ms since 1970), and the
 * screen turns it into words when it renders. The label is derived, never
 * stored, so "18m" becomes "19m" without anyone updating the data.
 */
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** "now", "18m", "3h", "Mon", "Dec 3": the right-hand time in a chat row */
export function shortAgo(sentAt: number, now = Date.now()) {
  const diff = now - sentAt
  if (diff < MINUTE) return 'now'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m`
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h`
  if (diff < 7 * DAY) return new Date(sentAt).toLocaleDateString('en-CA', { weekday: 'short' })
  return new Date(sentAt).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })
}

/** "10:02": the time under a message bubble (24-hour, like the Figma file) */
export function clock(sentAt: number) {
  return new Date(sentAt).toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
}

/** Start of the calendar day, used to group messages under "Today", "Yesterday"… */
export function dayKey(sentAt: number) {
  const d = new Date(sentAt)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

/** "Today", "Yesterday", "Monday", "December 3" */
export function dayLabel(sentAt: number, now = Date.now()) {
  const days = Math.round((dayKey(now) - dayKey(sentAt)) / DAY)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return new Date(sentAt).toLocaleDateString('en-CA', { weekday: 'long' })
  return new Date(sentAt).toLocaleDateString('en-CA', { month: 'long', day: 'numeric' })
}

/** "12m", "3h", "2d" for a feed card, from an ISO date the API sent */
export function timeAgo(iso: string, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / MINUTE))
  if (minutes < 60) return `${minutes}m`
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)}h`
  return `${Math.round(minutes / 1440)}d`
}
