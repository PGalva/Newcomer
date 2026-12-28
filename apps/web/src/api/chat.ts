import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPatch, apiPost } from '@/lib/api'
import { meKey, type Me, type Person } from './session'

/*
 * Chat (ADR 0014, now from the API). The server derives what the old
 * context derived: list order, last message and unread count.
 *
 *   ['conversations']
 *   ├─ ['conversations', 'list']        Chat list, Profile's groups
 *   └─ ['conversations', 'detail', 7]   one chat with its messages
 *
 * New messages from other people show up on the next refetch (when you come
 * back to the tab or open the chat). Live delivery is Phase 4e (Action Cable).
 */
export type ChatKind = 'dm' | 'group' | 'meetup'

type MessageDto = { id: number; kind: 'text' | 'meetup'; author: Person; sentAt: string; text?: string; eventId?: string | null }

export type ConversationDto = {
  id: number
  kind: ChatKind
  title: string
  /** Small grey label next to the name ("Veteran · 4 yrs", "Meetup chat") */
  tag: string | null
  avatar: string | null
  /** Arch photo for groups */
  photo: string | null
  eventId: string | null
  members: number
  unreadCount: number
  lastMessage: MessageDto | null
  messages?: MessageDto[]
}

/*
 * What screens use. Still a discriminated union (ADR 0014): a meetup message
 * has an eventId and no text. sentAt becomes milliseconds for lib/time.
 */
type MessageBase = { id: number; author: Person; sentAt: number; mine: boolean; pending?: boolean }
export type ChatMessage = (MessageBase & { kind: 'text'; text: string }) | (MessageBase & { kind: 'meetup'; eventId: string })

export type Conversation = Omit<ConversationDto, 'lastMessage' | 'messages'> & {
  lastMessage: ChatMessage | null
  messages: ChatMessage[]
}

export const conversationsKey = ['conversations'] as const
const detailKey = (id: number) => [...conversationsKey, 'detail', id] as const

function toMessage(m: MessageDto, meId: number | undefined): ChatMessage {
  const base = { id: m.id, author: m.author, sentAt: Date.parse(m.sentAt), mine: m.author.id === meId, pending: m.id < 0 }
  return m.kind === 'meetup' ? { ...base, kind: 'meetup', eventId: m.eventId ?? '' } : { ...base, kind: 'text', text: m.text ?? '' }
}

function useToConversation() {
  const queryClient = useQueryClient()
  const meId = queryClient.getQueryData<Me | null>(meKey)?.id
  return (c: ConversationDto): Conversation => ({
    ...c,
    lastMessage: c.lastMessage ? toMessage(c.lastMessage, meId) : null,
    messages: (c.messages ?? []).map((m) => toMessage(m, meId)),
  })
}

export function useConversations() {
  const toConversation = useToConversation()
  return useQuery({
    queryKey: [...conversationsKey, 'list'],
    queryFn: () => apiGet<ConversationDto[]>('/conversations'),
    select: (list) => list.map(toConversation),
  })
}

export function useConversation(id: number) {
  const toConversation = useToConversation()
  return useQuery({
    queryKey: detailKey(id),
    queryFn: () => apiGet<ConversationDto>(`/conversations/${id}`),
    enabled: Number.isInteger(id),
    select: toConversation,
  })
}

/*
 * Send a text or share a meetup. Optimistic: the bubble appears at once with
 * a temporary negative id (and a "Sending…" label); the refetch swaps it for
 * the real message. If the server refuses, the bubble disappears.
 */
export function useSendMessage(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (message: { text: string } | { eventId: string }) => apiPost<MessageDto>(`/conversations/${id}/messages`, { message }),
    onMutate: async (message) => {
      await queryClient.cancelQueries({ queryKey: detailKey(id) })
      const previous = queryClient.getQueryData<ConversationDto>(detailKey(id))
      const me = queryClient.getQueryData<Me | null>(meKey)
      if (previous && me) {
        const temp: MessageDto = {
          id: -Date.now(),
          kind: 'text' in message ? 'text' : 'meetup',
          author: me,
          sentAt: new Date().toISOString(),
          ...message,
        }
        queryClient.setQueryData<ConversationDto>(detailKey(id), { ...previous, messages: [...(previous.messages ?? []), temp] })
      }
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(detailKey(id), context.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: conversationsKey }),
  })
}

/** Opening a chat marks it read. The list's badge goes to 0 without a refetch. */
export function useMarkRead(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiPatch<{ unreadCount: number }>(`/conversations/${id}/read`),
    onSuccess: () =>
      queryClient.setQueryData<ConversationDto[]>([...conversationsKey, 'list'], (list) =>
        list?.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)),
      ),
  })
}
