# 0021. Authorization by scoping to the signed-in user, and idempotent toggles

- **Status:** Accepted
- **Date:** 2026-12-27
- **Deciders:** Pedro Barbosa

## Context

Phase 4c-2 adds every write the screens need: ask, answer, vote, join a meetup, save a deal, tick a checklist step, send a message, mark a chat read, edit your profile. Being signed in (ADR 0019) says *who* you are; now the API must also decide *whether you may* do each thing:

- post only in chats you're a member of;
- delete only your own question or answer;
- edit only your own profile;
- not mark your own answer as helpful.

And the app taps buttons that flip a state on and off (join/leave, save/unsave, vote/unvote, done/undone), sometimes twice in a row or on a flaky connection.

Options considered for authorization: a policy gem (Pundit, one Policy class per resource) or **scoping lookups through `current_user`**. For toggles: one `PATCH { joined: true }`, or **`POST` to turn on and `DELETE` to turn off**.

## Decision

**1. Scope every lookup through `current_user`.**

```ruby
current_user.conversations.find(params[:conversation_id])  # not Conversation.find
current_user.questions.find(params[:id]).destroy!            # not Question.find
current_user.update!(attrs)                                  # PATCH /me, no /users/:id
```

If the record isn't yours, it simply isn't found: **404**, the same answer as a record that doesn't exist, so the API doesn't confirm that someone else's chat is there. There is no separate "check" a developer can forget to call.

**2. Rules that aren't about ownership live in the model**, so no code path (console, future endpoint, background job) can skip them:

- `AnswerVote`: you can't mark your own answer as helpful (422).
- `Message`: the author must be a member of the conversation. Controllers already scope the lookup; this is the second line of defence.

**3. Toggles are a singular sub-resource, `POST` on / `DELETE` off, both idempotent:**

```
POST   /events/:id/join          DELETE /events/:id/join
POST   /deals/:slug/save         DELETE /deals/:slug/save
POST   /answers/:id/vote         DELETE /answers/:id/vote
POST   /checklist/:slug/completion   DELETE …/completion
```

Repeating a verb changes nothing and still answers **200 with the item's new state** (`going`, `joinedByMe`, `savedByMe`, `done`), so the web app can retry safely and update the screen from the response.

**4. Race-safe creation:** `find_or_create_safely!` = `find_or_create_by!` plus a rescue on the unique index (`RecordNotUnique` → return the row that won). `create_or_find_by!` looked like the tool for this, but its `create!` runs the uniqueness validation first and fails with `RecordInvalid`, which a test caught.

Pundit stays available if roles appear (moderators hiding scam posts, group admins).

## Consequences

- Good: authorization reads as plain Rails; forgetting it is hard because the scoped lookup *is* the check.
- Good: 404 for other people's things leaks nothing; tests prove nothing is written in those cases.
- Good: idempotent toggles make double taps and retries harmless, and Phase 4d can apply optimistic updates and reconcile with the response.
- Cost: rules that depend on roles or on many records at once would outgrow scoping; that's the moment to add policies.
