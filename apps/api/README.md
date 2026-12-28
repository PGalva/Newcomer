# Newcomer API

Rails 8.1 in API mode, backed by PostgreSQL 17. It serves JSON to the React app in [`../web`](../web).

```bash
docker compose up -d db   # from the repo root
bundle install
bin/rails db:prepare
bin/rails server          # http://localhost:3000
bin/ci                    # RuboCop, bundler-audit, Brakeman, tests, seeds
```

## Data model

14 tables, diagram and reasons in [ADR 0018](../../docs/adr/0018-data-model.md). Explore them with:

```bash
bin/rails db:seed:replant   # wipe and reseed the demo data
bin/rails "chat:say[arfat,Hi!]"   # send a live chat message as a neighbour
bin/rails console           # then e.g. User.find_by(handle: "allora").memberships.map(&:unread_count)
```

## Endpoints

| Endpoint | What it returns |
|---|---|
| `GET /up` | 200 if the app boots (Rails built-in, for load balancers) |
| `GET /api/v1/health` | `{ status, database, rails }`; 503 if Postgres is unreachable |
| `POST /api/v1/users` | Sign up `{ user: { name, emailAddress, password, city, arrival } }` and sign in |
| `POST /api/v1/session` | Sign in `{ emailAddress, password }`: sets the session cookie |
| `DELETE /api/v1/session` | Sign out: deletes the session row and the cookie |
| `GET /api/v1/me` | The signed-in user (401 when signed out) |
| `GET /api/v1/cities` | Cities for onboarding (public) |
| `GET /api/v1/questions` | Feed, newest first, top answer each (`?category=housing`) |
| `GET /api/v1/questions/:id` | Thread with every answer, most helpful first |
| `GET /api/v1/events` | Upcoming meetups in your city (`?city=slug`), or the ones you joined (`?joined=true`) |
| `GET /api/v1/events/:slug` | One meetup (`walk`) |
| `GET /api/v1/conversations` | Your chats with `unreadCount` and `lastMessage` |
| `GET /api/v1/conversations/:id` | One chat with its messages (404 if you're not a member) |
| `GET /api/v1/deals` | Deals in your city with `savedByMe` (`?category=`) |
| `GET /api/v1/checklist` | Survival Hub steps with `done` |
| `PATCH /api/v1/me` | Edit your own profile `{ me: { bio, arrival, city, … } }` |
| `POST /api/v1/questions` | Ask `{ question: { text, category, area?, eventId? } }` |
| `DELETE /api/v1/questions/:id` | Delete your own question (404 if it isn't yours) |
| `POST /api/v1/questions/:id/answers` | Answer `{ answer: { text } }` |
| `DELETE /api/v1/answers/:id` | Delete your own answer |
| `POST` / `DELETE /api/v1/answers/:id/vote` | Mark helpful / undo (not on your own answer) |
| `POST` / `DELETE /api/v1/events/:slug/join` | "I'm in" / leave |
| `POST` / `DELETE /api/v1/deals/:slug/save` | Save / unsave a deal |
| `POST` / `DELETE /api/v1/checklist/:slug/completion` | Tick / untick a step |
| `POST /api/v1/conversations/:id/messages` | `{ message: { text } }` or `{ message: { eventId } }` (members only) |
| `PATCH /api/v1/conversations/:id/read` | Mark the chat read |

Writes need `Content-Type: application/json` (ADR 0019). Toggles are idempotent and answer 200 with the new state (ADR 0021).

Auth: [ADR 0019](../../docs/adr/0019-cookie-sessions.md). JSON shapes: [ADR 0020](../../docs/adr/0020-json-contract-serializers.md), `app/serializers/`. Demo login: `allora@newcomer.test` / `newcomer-demo`.

Decisions: [ADR 0016](../../docs/adr/0016-rails-api-postgres.md) (why Rails + Postgres), [ADR 0017](../../docs/adr/0017-monorepo.md) (why one repo).
