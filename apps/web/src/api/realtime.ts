import { createConsumer, type Consumer } from '@rails/actioncable'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { apiPost } from '@/lib/api'
import { conversationsKey, type ConversationDto, type MessageDto } from './chat'
import { useMe } from './session'

/*
 * Live chat (ADR 0024). One WebSocket per signed-in tab, opened at /cable.
 *
 *   Rails: Message saved ─► ChatChannel.broadcast_to(each member)
 *                               │  (WebSocket, same session cookie)
 *   here:  received(payload) ─► write it into the TanStack Query cache
 *                               └─► the open thread, the chat list and the
 *                                   unread badge re-render by themselves
 *
 * The socket doesn't replace the REST calls: it only fills the cache that
 * the REST calls already created. If the socket drops, the app still works
 * (it refetches when you open a chat), and Action Cable reconnects on its own.
 *
 * Development: same origin (/cable through Vite), the session cookie signs in.
 * Production (ADR 0025): the web app is on Vercel and the API on Render, two
 * sites, so the cookie isn't sent on the socket. The app asks REST (which
 * goes through Vercel, cookie included) for a one-minute ticket and opens
 * VITE_CABLE_URL?token=… with it. A new ticket is fetched before every
 * reconnect, so an expired one never blocks the chat.
 */
type Incoming = { type: 'message'; conversationId: number; message: MessageDto }

const CABLE_URL = import.meta.env.VITE_CABLE_URL
let ticket = ''

/** Production only: a fresh one-minute ticket from POST /cable_token */
async function refreshTicket() {
  if (!CABLE_URL) return
  ticket = (await apiPost<{ token: string }>('/cable_token')).token
}

let consumer: Consumer | null = null
function getConsumer() {
  // A function, not a string: Action Cable calls it on every (re)connect,
  // so it always picks up the latest ticket.
  consumer ??= createConsumer(() => (CABLE_URL ? `${CABLE_URL}?token=${encodeURIComponent(ticket)}` : '/cable'))
  return consumer
}

export type LiveStatus = 'connecting' | 'live' | 'offline'

/** Mounted once for signed-in screens (RequireAuth). Returns the socket's status. */
export function useLiveChat(): LiveStatus {
  const queryClient = useQueryClient()
  const { data: me } = useMe()
  const meId = me?.id
  const [status, setStatus] = useState<LiveStatus>('connecting')

  useEffect(() => {
    if (!meId) return
    let cancelled = false
    let subscription: ReturnType<Consumer['subscriptions']['create']> | null = null
    let lastManualRetry = 0

    // Get the ticket first (production), then subscribe
    refreshTicket()
      .catch(() => {}) // no ticket: the socket is refused and REST keeps working
      .then(() => {
        if (cancelled) return
        subscription = getConsumer().subscriptions.create('ChatChannel', {
          connected: () => setStatus('live'),
          disconnected: ({ willAttemptReconnect }: { willAttemptReconnect: boolean }) => {
            setStatus('offline')
            // Tickets last a minute: fetch a new one for the next attempt.
            // A refused socket doesn't retry by itself, so reconnect by hand.
            // At most once every 30 s: if the server keeps refusing (wrong APP_ORIGIN),
            // don't hammer it; REST keeps the app working meanwhile.
            if (!CABLE_URL || Date.now() - lastManualRetry < 30_000) return
            lastManualRetry = Date.now()
            refreshTicket()
              .then(() => {
                if (!willAttemptReconnect && !cancelled) getConsumer().connect()
              })
              .catch(() => {})
          },
          received: (data: Incoming) => {
            if (data.type === 'message') receiveMessage(data.conversationId, data.message)
          },
        })
      })

    function receiveMessage(conversationId: number, message: MessageDto) {
      const mine = message.author.id === meId

      // 1. The open thread (only if it's in the cache): append, unless we already have it.
      //    Our own message replaces its temporary "Sending…" copy (negative id).
      queryClient.setQueryData<ConversationDto>([...conversationsKey, 'detail', conversationId], (c) => {
        if (!c) return c
        const list = c.messages ?? []
        if (list.some((m) => m.id === message.id)) return c
        const withoutTemp = mine ? list.filter((m) => !(m.id < 0 && m.kind === message.kind && m.text === message.text)) : list
        return { ...c, messages: [...withoutTemp, message], lastMessage: message }
      })

      // 2. The list: new last message, +1 unread if someone else wrote it, newest chat first
      const listKey = [...conversationsKey, 'list']
      const list = queryClient.getQueryData<ConversationDto[]>(listKey)
      if (list && !list.some((c) => c.id === conversationId)) {
        // A chat we didn't know about (someone added us): ask for the full list
        void queryClient.invalidateQueries({ queryKey: listKey })
        return
      }
      queryClient.setQueryData<ConversationDto[]>(listKey, (old) =>
        old
          ?.map((c) =>
            c.id === conversationId && c.lastMessage?.id !== message.id
              ? { ...c, lastMessage: message, unreadCount: mine ? c.unreadCount : c.unreadCount + 1 }
              : c,
          )
          .sort((a, b) => Date.parse(b.lastMessage?.sentAt ?? '0') - Date.parse(a.lastMessage?.sentAt ?? '0')),
      )
    }

    // Cleanup: leaving (sign out) closes the subscription; the next user gets a fresh one
    return () => {
      cancelled = true
      subscription?.unsubscribe()
      consumer?.disconnect()
      consumer = null
    }
  }, [meId, queryClient])

  return status
}
