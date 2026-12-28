# 0014. Chat state in its own context, with unread counts derived from read markers

- **Status:** Superseded by [0022](0022-server-state-tanstack-query.md) in Phase 4d (the data now comes from the API; the "store the fact, derive the rest" idea stays)
- **Date:** 2026-12-23
- **Deciders:** Pedro Barbosa

## Context

Phase 3c-2 adds the chat list (Figma 246:580) and one conversation (246:690). Both need the same messages: the list shows the last message, its time and an unread badge; the conversation shows every message and lets the user send one or share a meetup. The Profile lists the user's groups. A sent message must move its chat to the top of the list and survive a reload.

Options considered:

1. **Local state in each screen** (`useState` in the conversation). Simple, but the list can't see a new message and everything is lost when leaving the screen.
2. **A fifth independent context, `ChatProvider`**, persisted in localStorage, following ADR 0011.

## Decision

Option 2. `ChatProvider` stores two things only:

- `messages` by conversation id (`nc.chat.messages`)
- `readAt` by conversation id: when the user last opened that chat (`nc.chat.readAt`)

Everything else is **derived** while rendering: the list order (newest last message first), the preview text, the "18m" label and the unread count (`messages from others with sentAt > readAt`). Storing `unread: 2` would need updating in two places every time a message arrives or a chat is opened; a timestamp needs one update (`readAt = now`).

A message is a discriminated union, `{ kind: 'text', text } | { kind: 'meetup', eventId }`. A shared meetup renders `SharedMeetupCard`, which reuses `EventRow` and reads joined state from `SavedContext`, so joining in a chat and on the map is the same action.

`markRead` is wrapped in `useCallback` so the conversation screen can call it from an effect without re-running the effect on every render.

## Consequences

- Good: list, conversation and Profile can't disagree; adding the back end later means replacing where `messages` come from, not the screens.
- Good: the five contexts stay independent; screens combine them.
- Cost: messages from other people don't arrive yet (no server). Real-time delivery (WebSockets) belongs to the back-end phase.
- Cost: as with ADR 0013, seed messages live in localStorage after the first visit. Profile → Settings → "Reset demo data" clears every `nc.` key.
