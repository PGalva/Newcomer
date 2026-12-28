import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { conversations, seedMessages, seedReadAt, type ChatMessage, type Conversation } from '@/mocks/chat'

/*
 * Chat "drawer" (ADR 0014): every conversation's messages and when each one
 * was last read. Independent from the other drawers; the screens combine
 * them (a shared meetup card reads ChatContext AND the events API).
 *
 * Stored:   messages by conversation id, readAt by conversation id
 * Derived:  last message, unread count, list order
 */
type ChatValue = {
  /** Conversations sorted by their latest message, newest first */
  conversations: Conversation[]
  getConversation: (id: string) => Conversation | undefined
  messages: (id: string) => ChatMessage[]
  lastMessage: (id: string) => ChatMessage | undefined
  unreadCount: (id: string) => number
  send: (id: string, text: string) => void
  shareMeetup: (id: string, eventId: string) => void
  markRead: (id: string) => void
}

const ChatContext = createContext<ChatValue | undefined>(undefined)

export function ChatProvider({ children }: { children: ReactNode }) {
  const [byId, setById] = useLocalStorage<Record<string, ChatMessage[]>>('nc.chat.messages', seedMessages)
  const [readAt, setReadAt] = useLocalStorage<Record<string, number>>('nc.chat.readAt', seedReadAt)

  // useCallback: the chat screen calls markRead inside an effect. A stable
  // function (it only needs the setter) keeps that effect from re-running
  // every time any message changes.
  const markRead = useCallback((id: string) => setReadAt((r) => ({ ...r, [id]: Date.now() })), [setReadAt])

  const value = useMemo<ChatValue>(() => {
    const messages = (id: string) => byId[id] ?? []
    const lastMessage = (id: string) => messages(id).at(-1)

    function append(id: string, message: ChatMessage) {
      // Immutable update: a new object with a new array for this one chat
      setById((all) => ({ ...all, [id]: [...(all[id] ?? []), message] }))
      // Your own message means you've read everything above it
      setReadAt((r) => ({ ...r, [id]: message.sentAt }))
    }

    return {
      conversations: [...conversations].sort((a, b) => (lastMessage(b.id)?.sentAt ?? 0) - (lastMessage(a.id)?.sentAt ?? 0)),
      getConversation: (id) => conversations.find((c) => c.id === id),
      messages,
      lastMessage,
      unreadCount: (id) => messages(id).filter((m) => m.authorId !== 'me' && m.sentAt > (readAt[id] ?? 0)).length,
      send: (id, text) => append(id, { id: `m-${Date.now()}`, kind: 'text', authorId: 'me', sentAt: Date.now(), text }),
      shareMeetup: (id, eventId) => append(id, { id: `m-${Date.now()}`, kind: 'meetup', authorId: 'me', sentAt: Date.now(), eventId }),
      markRead,
    }
  }, [byId, setById, readAt, setReadAt, markRead])

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used inside <ChatProvider>')
  return ctx
}
