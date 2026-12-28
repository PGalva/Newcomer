# 0024. Live chat with Action Cable, one stream per person

- **Status:** Accepted
- **Date:** 2026-12-28
- **Deciders:** Pedro Barbosa

## Context

After Phase 4d the chat reads and writes the API, but a message from someone else only appears when you reopen the chat or the cache refetches. A chat has to feel live.

Options considered:

1. **Polling:** refetch the open chat every few seconds. Simple, but slow to arrive and wasteful (most requests return nothing new).
2. **Action Cable** (WebSockets, built into Rails): the server pushes each new message the moment it is saved.
3. **A hosted service** (Pusher, Ably): more moving parts and another account for a feature Rails already has.

## Decision

Option 2.

- **Sign-in is the same cookie.** `ApplicationCable::Connection` reads the signed, httpOnly `session_id` cookie (ADR 0019). No token in the URL, nothing for JavaScript to store. No valid session: the socket is refused.
- **Origin check instead of CORS.** Browsers don't apply CORS to WebSockets, so any site could try to open one with your cookie. `allowed_request_origins` only accepts the web app (`localhost:5173` in development, `APP_ORIGIN` in production).
- **One stream per person** (`ChatChannel`, `stream_for current_user`), not one per conversation. The app subscribes once after sign-in and hears about every chat: the open thread, the list and the unread badges all update. Who receives a message is decided when broadcasting (only members), so a client can't subscribe to someone else's chat.
- **Broadcast after commit.** `Message` broadcasts in `after_create_commit`, so a rolled-back message is never announced. The payload is the same `MessageSerializer` JSON as the REST API.
- **The socket fills the cache, it doesn't replace REST.** `api/realtime.ts` writes incoming messages into the TanStack Query entries the screens already read. If the socket drops, the app still works through REST, and Action Cable reconnects on its own.
- **Postgres as the pub/sub adapter** (`LISTEN/NOTIFY`), in development and production: no Redis to run or host, and a console or rake task can broadcast too (`bin/rails "chat:say[arfat,Hi]"`).

## Consequences

- Messages arrive in well under a second; the thread you're in marks itself read as they arrive.
- One open WebSocket per signed-in tab. The Postgres adapter is fine at this scale; a large deployment would move to Redis or Solid Cable without changing the channel code.
- Deploying needs `APP_ORIGIN` set, and the host must allow WebSockets on `/cable` (Phase 5).
- Typing indicators, presence ("online") and read receipts are not part of this phase.
