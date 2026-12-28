import { createConsumer, type Consumer } from '@rails/actioncable'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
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
 */
type Incoming = { type: 'message'; conversationId: number; message: MessageDto }

let consumer: Consumer | null = null
function getConsumer() {
  // Same origin: in development Vite proxies /cable to Rails (vite.config.ts)
  consumer ??= createConsumer('/cable')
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
    const subscription = getConsumer().subscriptions.create('ChatChannel', {
      connected: () => setStatus('live'),
      disconnected: () => setStatus('offline'),
      received: (data: Incoming) => {
        if (data.type === 'message') receiveMessage(data.conversationId, data.message)
      },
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
      subscription.unsubscribe()
      consumer?.disconnect()
      consumer = null
    }
  }, [meId, queryClient])

  return status
}
