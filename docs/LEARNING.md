# Newcomer · front-end study guide

One section per phase. Read the section, open the files it mentions, and try to answer the questions at the end before moving on. Architecture decisions (the *why*) live in [`docs/adr/`](adr/README.md).

---

## Phase 0 · Setup

- `index.html` has an empty `<div id="root">`.
- `src/main.tsx` renders `<App />` into it (`createRoot(...).render(...)`).
- `src/App.tsx` is the first component: **a function that returns JSX**.
- `npm run dev` does not type-check (it's fast on purpose). `npm run build` (`tsc -b`) does.

---

## Phase 1 · Tokens + Tailwind

**Core idea:** the Figma design system becomes CSS in one place (`src/index.css`), and Tailwind turns it into classes.

```
Figma variable          CSS var (:root)       Tailwind (@theme)      JSX
color/bg/page      ->   --nc-bg-page     ->   --color-page      ->   className="bg-page"
color/text/primary ->   --nc-text        ->   --color-ink       ->   className="text-ink"
Newcomer/Heading L ->          (@utility text-heading-l)          ->   className="text-heading-l"
```

Read in this order:

1. `vite.config.ts`: the `tailwindcss()` plugin and the `@` → `src/` alias.
2. `src/index.css`: the 3 layers (tokens, `@theme inline`, `@utility`).
3. `src/lib/utils.ts`: `cn()`, which merges classes and resolves conflicts.
4. `src/components/Logo.tsx`: the first real component.
   - `cva()` describes the **Figma variants** (Default / Large / Splash).
   - `size` is a **prop**: how a parent configures a child, `<Logo size="large" />`.
   - `VariantProps<typeof logoVariants>` makes TypeScript accept only those 3 values.

Why `text-ink` and not `text-text`? See [ADR 0003](adr/0003-semantic-token-naming.md).

**Phase 1 questions**

1. In `<Logo size="splash" />`, who decides the bar colors: `cva` or the `if` inside the component? Why isn't that part in `cva`?
2. What happens to the whole app if you change `--nc-bg-page` to `#ffffff`?
3. Try `<Logo size="huge" />`. Where does the error show up: browser or editor? Why?

---

## Phase 2a · Core components + Storybook

**Core idea:** each Figma component becomes one `.tsx` file with the same variants, plus a `.stories.tsx` file that renders every variant in Storybook.

### New React concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Props + defaults** | `Chip.tsx` | `function Chip({ tone = 'neutral' })` – the parent passes values; defaults fill the gaps. |
| **`children`** | `Button.tsx` | Whatever you put between `<Button>…</Button>` arrives as `props.children`. The label is not a prop, it's content. |
| **Spreading native props** | `Button.tsx` (`...props`) | `ComponentProps<'button'>` gives our Button every native attribute (`onClick`, `disabled`, `type`) for free. |
| **Polymorphism with `asChild`** | `Button.tsx` | `<Button asChild><Link to="/login" /></Button>` keeps the button style but renders a link. Uses Radix `Slot`. |
| **Composition** | `PillField.tsx` | Field is built *from* FieldLabel, exactly like in Figma. |
| **Controlled vs uncontrolled** | `UnderlineTabs.tsx` | Tabs can manage their own active tab (`defaultValue`) or let the parent own it (`value` + `onValueChange`). |
| **Router-aware components** | `BottomNav.tsx` | `NavLink` knows which route is active, so the nav doesn't need an `active` prop. |
| **Accessibility as API** | `IconButton.tsx` | `aria-label` is a **required** prop: TypeScript won't let you ship an icon button screen readers can't read. |

### Commands in this phase and why

| Command | Why |
|---|---|
| `npm run storybook` | Starts the catalog on `localhost:6006`. Second dev server, separate from the app (`5173`). |
| `npm run build-storybook` | Builds the catalog as a static site (`storybook-static/`) you can host and link from the portfolio. |
| `npm run build` | Type-checks + builds the app. Run it before every commit. |

**Phase 2a questions**

1. Why does `Button` take its label as `children` instead of a `label` prop, while Figma calls it "Label"?
2. `BottomNav` has no `active` prop, but Figma has `Active = Home | Hub | Chat | Profile`. Where does that information come from in code?
3. Open the **Accessibility** tab in Storybook on `Chip / All tones`. Does any tone fail contrast? What would you change: the token or the component?

---

## Phase 2b · Pattern and card components

**Core idea:** bigger components are **compositions** of the 2a ones (QuestionCard = Avatar + Chip + Button), and they **don't own state**: the screen does ([ADR 0009](adr/0009-stateless-pattern-components.md)).

### New React concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Lifting state up** | `StepRow.stories.tsx › Checklist` | The list's parent holds `done`; each row gets `state` + `onToggle`. The ProgressCard can read the same state. |
| **Derived values** | `ProgressCard.tsx`, `EventRow.tsx` | If you can compute it from props, compute it in render. Never `useState` for a ratio or a count. |
| **Updating object state immutably** | `setDone(prev => ({ ...prev, [id]: !prev[id] }))` | React only re-renders when it gets a *new* object; mutating `prev[id]` would be ignored. |
| **Discriminated unions** | `QuestionCard.tsx` | `variant: 'answer' \| 'scam' \| 'meetup'` decides which props are required; inside `if (props.variant === 'scam')` TS knows `flaggedBy` exists. |
| **Private sub-components** | `TopAnswer`, `ScamWarning` | Small functions in the same file make a big component readable without growing the public API. |
| **Lists and `key`** | every `.map()` | `key` tells React which item is which between renders. Use a stable id, never the array index when items can move. |
| **SVG in React** | `ProgressCard.tsx` | SVG attributes are camelCase in JSX (`strokeWidth`, `strokeDasharray`), and can be computed from props. |
| **Semantic roles** | StepRow (`checkbox`), ProgressCard (`progressbar`) | A `<button>` can announce itself as a checkbox with `role` + `aria-checked`. |

### Why Tailwind classes can't be built at runtime

`tints.ts` writes `'bg-mint text-mint-ink'` in full instead of `` `bg-${tint}` ``. Tailwind scans the source **text** at build time and generates only the classes it finds; a string assembled at runtime never appears in the source, so its CSS would not exist.

**Phase 2b questions**

1. In the Checklist story, what would break if each StepRow kept its own `useState` for "done"?
2. Why is `going + (joined ? 1 : 0)` computed in EventRow instead of the parent passing an already-updated number? Which option is better when there's a back end?
3. Try `<QuestionCard variant="scam" tags={[...]} />` without `flaggedBy`. Read the TypeScript error: what is it telling you?

---

## Phase 3a · Onboarding screens, routing and Context

**Core idea:** screens are just components assembled from the design system; React Router decides **which** screen renders for a URL; a Context shares data **between** screens ([ADR 0010](adr/0010-onboarding-context-localstorage.md)).

Read in this order: `main.tsx` → `router.tsx` → `layouts/AppShell.tsx` → `context/OnboardingContext.tsx` → `hooks/useLocalStorage.ts` → the four files in `screens/onboarding/` → `screens/hub/HubScreen.tsx`.

> `App.tsx` (the Phase 1 token page) was removed; Storybook now documents the tokens.

### New React concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Routing** | `router.tsx` | A list of `{ path, element }`. Nested children render inside the parent's `<Outlet />`. |
| **Navigating** | `<Link>`, `useNavigate()`, `<Navigate>` | Link = the user clicks; `navigate()` = code decides (after submit); `<Navigate>` = redirect while rendering (route guard in Hub). |
| **`useEffect` + cleanup** | `SplashScreen.tsx` | Runs after paint. Returning a function cancels the timer if the user taps first or leaves. |
| **Context** | `OnboardingContext.tsx` | `createContext` + a Provider high in the tree + `useContext` anywhere below. Avoids passing props through screens that don't care. |
| **Custom hooks** | `useLocalStorage.ts`, `useOnboarding()` | Functions starting with `use` that combine other hooks. Reusable logic, not reusable UI. |
| **Lazy state initializer** | `useState(() => JSON.parse(...))` | The function runs only on the first render. |
| **`useMemo`** | Provider `value` | Keeps the same object between renders unless `state` changed, so readers don't re-render for nothing. |
| **Controlled vs uncontrolled forms** | Location search vs Login form | Controlled when the UI reacts while typing (filtering); uncontrolled + `FormData` when you only need values on submit. |
| **Draft vs committed state** | `LocationScreen.tsx` | Choices live in `useState` until Continue commits them to the Context. |
| **`event.preventDefault()`** | `LoginScreen.tsx` | A `<form>` submit reloads the page by default; in a SPA we stop that and navigate ourselves. |

### Try it

1. Run `npm run dev`, go through the flow, pick a city, then **reload** on `/hub`. Open DevTools → Application → Local Storage → `nc.onboarding`.
2. Click "Reset onboarding (dev)" and open `/hub` directly: the route guard sends you back.

**Phase 3a questions**

1. Why does the Splash `useEffect` return `() => clearTimeout(timer)`? What would happen in React StrictMode (which mounts components twice in dev) without it?
2. Location keeps `cityId` in local state and only writes to the Context on Continue. What would change for the user if it wrote to the Context on every tap?
3. The Context stores `cityId`, not the whole `city` object. What problem does that avoid?

---

## Phase 3b · Survival Hub, Deals and independent contexts

**Core idea:** state lives where its readers are. Search text and the active tab belong to one screen (`useState`); checklist progress and saved deals are read by several screens, so they get their own Context ([ADR 0011](adr/0011-independent-contexts.md)).

Read in this order: `context/ChecklistContext.tsx` → `context/SavedContext.tsx` → `main.tsx` → `layouts/TabLayout.tsx` → `screens/hub/HubScreen.tsx` + `NextStepCard.tsx` → `screens/deals/DealsScreen.tsx`.

### The "drawers" model

A Context is a drawer. Every component that calls its hook is watching that drawer, and **any change inside it re-renders everyone watching**. Separate drawers mean ticking a checklist step doesn't re-render the LocationPill, which only watches the onboarding drawer.

See it yourself: React DevTools → ⚛ Components → ⚙ → "Highlight updates when components render". Tick a step on the Hub: the StepRows and ProgressCard flash, the header's LocationPill doesn't.

### New React concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Layout routes** | `TabLayout.tsx` | A route with no `path`, only an `element` with `<Outlet />`: it wraps its children with shared UI (BottomNav) and logic (the guard). |
| **Guard in one place** | `TabLayout.tsx` | One `<Navigate>` protects every tab screen, instead of repeating it in each. |
| **Catch-all route** | `{ path: '*' }` in `router.tsx` | Any unknown URL lands here. |
| **Derived state in a provider** | `ChecklistContext.tsx` | `nextStep`, `doneCount` and each row's `state` are computed once from `done`, inside `useMemo`. |
| **Immutable array updates** | `toggleId()` in `SavedContext.tsx` | `filter` to remove, `[...list, id]` to add: always a new array, never `push`/`splice`. |
| **Lists from data** | Hub and Deals | Figma exported 7 copies of StepRow and 3 of DealCard; code has one `.map()` over a data array. |
| **Spreading an object into props** | `<DealCard {...d} />` | Passes every field of `d` as a prop with the same name. |
| **Disclosure pattern** | `NextStepCard.tsx` | `aria-expanded` + `aria-controls` on the button that shows/hides "What you'll need". |
| **Co-located components** | `screens/hub/NextStepCard.tsx` | Used by one screen only, so it lives next to it, not in `components/ui`. |
| **`useCallback`** | `closeToast` in `HubScreen.tsx` | Keeps the same function between renders. The Toast's effect depends on `onClose`; a new function every render would restart its 5 s timer. |
| **Effect dependencies** | `Toast.tsx` | `[message, duration, onClose]`: the effect re-runs (and cleans up the old timer) only when one of these changes. |

**Phase 3b questions**

1. The Deals search text is `useState` in the screen, but saved deals are in a Context. What question did we ask to decide each one?
2. Why does `SavedContext` store `string[]` instead of a `Set<string>`? (Hint: what does `localStorage` store?)
3. `TabLayout` returns `<Navigate>` when there's no city. Why is this better than putting the same check inside HubScreen, DealsScreen, HomeScreen…?

---

## Phase 3c-1 · Community: Home, Meetups map, Question thread

**Core idea:** URLs carry identity (`/home/questions/:id`), refs reach the real DOM (focus an input), heavy libraries load on demand, and third-party code stays behind one component ([ADR 0012](adr/0012-maplibre-openfreemap.md), [ADR 0013](adr/0013-community-context.md)).

Read in this order: `router.tsx` → `layouts/RequireCity.tsx` → `context/CommunityContext.tsx` → `screens/home/HomeScreen.tsx` → `QuestionThreadScreen.tsx` → `screens/meetups/MeetupsScreen.tsx` → `MeetupsMap.tsx` → `BottomSheet.tsx`.

### New React concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **URL parameters** | `/home/questions/:id` + `useParams()` | The id lives in the URL, so a thread survives a reload and can be shared. |
| **Router state** | `navigate(url, { state: { focusComposer: true } })` | Pass a hint to the next screen without putting it in the URL. |
| **`useRef` for DOM access** | Ask button → `composerRef.current.focus()` | A ref points at the real element; changing it doesn't re-render. |
| **Refs for many elements** | `rowRefs` in `MeetupsScreen.tsx` | An object of refs keyed by id, to scroll a list row into view. |
| **Code splitting** | `lazy: () => import(...)` in `router.tsx` | The map screen and MapLibre are separate files, downloaded on first visit. |
| **Wrapping a third-party library** | `MeetupsMap.tsx` | Only this file knows MapLibre exists; the screen speaks in events and ids. |
| **Graceful failure** | `onError` + a `loaded` ref | Fatal errors before the map loads show the Figma map; a missing tile afterwards is only logged. |
| **Web Workers** | `setWorkerUrl(maplibreWorkerUrl)` in `MeetupsMap.tsx` | MapLibre draws in a second JS thread loaded from its own file; the bundler renames that file, so we hand its URL over. |
| **Vite `?url` imports** | `import x from '…/maplibre-gl-worker.mjs?url'` | Don't run this file: copy it into the build and give me its final URL. |
| **Pointer events** | `BottomSheet.tsx` | `pointerdown / move / up` + `setPointerCapture` for drag; tap vs drag decided by distance. |
| **Stretched link** | `QuestionCard` `to` prop | A link's `::after` covers the card; buttons stay clickable with `relative z-10`. |
| **Copying a Set** | `toggleFilter` | `new Set(prev)` before `add/delete`, same rule as objects and arrays. |
| **Nested immutable updates** | `CommunityContext.toggleHelpful` | `map` the questions, spread the one that changes, `map` its answers. |
| **Unions catching mistakes** | passing `onAnswer` to a meetup card | TypeScript rejected a prop the meetup variant doesn't have. |

### Try it

1. In DevTools → Network, open Home: no `maplibre-gl` file. Tap "Meetups & buddies": it downloads now.
2. Tap "I'm in" on Rafael's card, open the map: the Lighthouse Park row says "Joined".
3. Drag the sheet handle, or focus it with Tab and press ↑ / ↓.

**Phase 3c-1 questions**

1. Why is the thread id in the URL, but "focus the composer" in router state?
2. `MeetupsMap` gets `events` and returns `onSelect(id)`. What would you change if we swapped MapLibre for Google Maps? What wouldn't change?
3. Why does `toggleFilter` create `new Set(prev)` instead of calling `prev.add(f)`?
4. The map bug only showed up when the map actually ran. Why did `tsc` and `vite build` both pass? What kind of check would have caught it?

## Phase 3c-2 · Chat, Group chat, Profile

**Core idea:** store the smallest set of facts and derive everything else while rendering. Chat stores messages and *when you last read* each chat; the unread badge is a calculation. The Profile stores nothing at all ([ADR 0014](adr/0014-chat-context.md), [ADR 0015](adr/0015-profile-derived-state.md)).

Read in this order: `mocks/chat.ts` → `context/ChatContext.tsx` → `lib/time.ts` → `screens/chat/ChatListScreen.tsx` → `ChatThreadScreen.tsx` → `screens/profile/ProfileScreen.tsx`.

### New React concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Derived state** | `unreadCount` in `ChatContext` | Count messages newer than `readAt` instead of storing a number that can go stale. |
| **Timestamps, not labels** | `shortAgo(sentAt)` in `lib/time.ts` | Store when; turn it into "18m" while rendering, so it's always current. |
| **Discriminated union for data** | `ChatMessage` (`text` \| `meetup`) | `kind` decides which fields exist; the screen switches on it. |
| **`useCallback` for effect dependencies** | `markRead` → effect in `ChatThreadScreen` | A stable function keeps the "mark as read" effect from re-running on every render. |
| **Effects that sync with the screen** | `endRef.scrollIntoView` | After a new message renders, scroll to it. Effects run after React updates the DOM. |
| **`Fragment` with a key** | day pill + bubble in one `map` | Return two siblings per item without an extra `<div>`. |
| **One screen, many variants** | `ThreadHeader` switches on `kind` | Group, DM and meetup chats share layout and logic. |
| **State in the URL** | `useSearchParams` for `?tab=` | Links can open a specific tab, and a reload keeps it. |
| **Reading many contexts** | `ProfileScreen` | Independent drawers, combined by the screen that needs them. |
| **`history.state.idx`** | `goBack()` in `ProfileScreen` | React Router's position counter tells us if there's a page to go back to. |
| **`inline-block` on spans** | `ArchPhoto` fix | A `<span>` ignores width/height unless it's a block or a flex item. |

### Try it

1. Open Chat: Arfat has 2 unread. Open his chat, go back: the badge is gone. Reload: still gone (`readAt` is saved).
2. Send a message to Camilla: her row jumps to the top with "You: …".
3. In BrasaNada, tap Join on the Brazilian picnic. Open the map, then the Profile: it's "Joined" on both, and Meetups went up by one.
4. Ask a question on Home, then open Profile → Questions.
5. DevTools → Application → Local Storage: find `nc.chat.readAt` and watch it change when you open a chat.

**Phase 3c-2 questions**

1. Why store `readAt` instead of `unread: 2`? What would have to change in each approach when a new message arrives?
2. `markRead` is in the effect's dependency list. What would happen without `useCallback` in the provider?
3. The Profile shows 0 questions for a new user, while Figma shows 4. Why is that the better behaviour?
4. Why does the open Profile tab live in the URL, but the Settings menu's open/closed state doesn't?

## Phase 4a · Monorepo, Rails API, PostgreSQL, CI

**Core idea:** the front end asks, the back end answers. The browser only ever talks to `localhost:5173`; Vite passes `/api/*` on to Rails, Rails asks Postgres, and JSON comes back ([ADR 0016](adr/0016-rails-api-postgres.md), [ADR 0017](adr/0017-monorepo.md)).

```
Browser ──GET /api/v1/health──▶ Vite :5173 ──proxy──▶ Rails :3000 ──SELECT 1──▶ Postgres :5432 (Docker)
        ◀──────────── {"status":"ok","database":"ok"} ◀────────────────────────
```

Read in this order: `compose.yaml` → `apps/api/config/database.yml` → `config/routes.rb` → `app/controllers/api/v1/health_controller.rb` → its test → `apps/web/vite.config.ts` (proxy) → `apps/web/src/lib/api.ts` → `.github/workflows/ci.yml`.

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Monorepo** | `apps/web`, `apps/api` | Two apps, one history: a feature can change both in one PR. |
| **`git mv`** | first commit of the phase | Moving files this way keeps their history (`git log --follow`). |
| **Rails API mode** | `--api`, `ActionController::API` | No HTML views or cookies-by-default; controllers render JSON. |
| **Versioned routes** | `namespace :api { namespace :v1 }` | `/api/v1/...` lets a future v2 change without breaking v1 clients. |
| **Docker Compose** | `compose.yaml` | Postgres in a container: same version for everyone, nothing installed on the system. |
| **Named volume** | `pgdata:` | The database files outlive the container (`down` keeps them, `down -v` deletes them). |
| **Config from env vars** | `ENV.fetch("DB_HOST", "localhost")` | Defaults for development, overrides for CI and production. |
| **Dev proxy vs CORS** | `server.proxy` in Vite | One origin for the browser, so no cross-origin rules are needed in development. |
| **Health endpoint** | `HealthController#show` | A cheap request that proves the whole chain works; 503 when the database is down. |
| **CI service containers** | `services: db:` in the workflow | GitHub starts Postgres next to the test job, like Compose does locally. |
| **Security scanners** | Brakeman, bundler-audit | Static checks for vulnerable code and gems on every PR (they caught the Ruby CVE). |

### Try it

1. `docker compose up -d db`, then `docker compose ps`: the db shows `healthy`.
2. Start Rails and open http://localhost:3000/api/v1/health. Then http://localhost:5173/api/v1/health with Vite running: same answer, through the proxy.
3. `docker compose stop db`, reload the health URL: 503 and `"database":"unreachable"`. `docker compose start db` to bring it back.
4. `cd apps/api && bin/ci`: watch each step (style, audit, Brakeman, tests).

**Phase 4a questions**

1. Why does the web app call `/api/v1/health` and not `http://localhost:3000/api/v1/health`?
2. Postgres runs in Docker but Rails doesn't. What would we gain and lose by putting Rails in a container too?
3. The health test fakes a database failure. Why is testing the failure path as important as the happy path?
4. Why version the API (`/v1`) before there's even a second version?

## Phase 4b · Data model

**Core idea:** store the fact, derive the result. The same rule as derived state in React, now in the database ([ADR 0018](adr/0018-data-model.md)).

| In the web app (localStorage) | In the database |
|---|---|
| `readAt[conversationId] = time` (ChatContext) | `memberships.last_read_at` |
| `unreadCount(id)` computed while rendering | `membership.unread_count`, a `COUNT` query |
| `joinedEvents: ['walk']` (SavedContext) | `event_joins` rows, unique per (user, event) |
| `isHelpful(answerId)` | `answer_votes` rows, unique per (user, answer) |
| `ChatMessage = text \| meetup` | `messages.kind` + fields required per kind |
| `mocks/*.ts` | `db/seeds.rb` |

Read in this order: `db/migrate/` (one file per group of tables) → `db/schema.rb` (the result) → `app/models/membership.rb` → `app/models/message.rb` → `app/models/answer_vote.rb` → `test/models/` → `db/seeds.rb`.

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Migration** | `db/migrate/*.rb` | A versioned, reversible change to the schema; `schema.rb` is the sum of all of them. |
| **Foreign key + `references`** | `t.references :author, foreign_key: { to_table: :users }` | The database refuses a message whose author doesn't exist. |
| **Join table (many-to-many)** | `event_joins`, `memberships` | One row per pair: a user joins many events; an event has many users. |
| **Unique composite index** | `add_index ... [:user_id, :event_id], unique: true` | The database itself refuses duplicates, even past a buggy validation. |
| **`has_many :through`** | `User#joined_events` | Walk the join table in one call: `user.joined_events`. |
| **`counter_cache`** | `belongs_to :event, counter_cache: :going_count` | Rails keeps a count column in sync on create/destroy: fast reads, no `COUNT`. |
| **String enums** | `enum :kind, { dm: "dm", ... }` | Readable values in SQL, predicates like `kind_dm?`, validated. |
| **Conditional validations** | `validates :body, presence: true, if: :text?` | A TypeScript-style union in a table: some fields only for some kinds. |
| **Postgres arrays** | `t.string :needs, array: true` | A short list in one column, no join table. |
| **Index for a query** | `messages (conversation_id, created_at)` | Exactly the shape of the unread query, so it reads only the rows it needs. |
| **Fixtures** | `test/fixtures/*.yml` | Known rows loaded before each test, with ERB for relative times. |
| **Idempotent seeds** | `find_or_initialize_by` in `seeds.rb` | Run it twice, get the same database. |

### Try it

1. `bin/rails db:seed:replant`, then `bin/rails console`:
   ```ruby
   me = User.find_by(handle: "allora")
   me.memberships.map { |m| [m.conversation.title || m.conversation.other_member_for(me).name, m.unread_count] }
   m = me.memberships.joins(:conversation).find_by(conversations: { kind: "dm" }); m.mark_read!; m.unread_count
   Event.find_by(title: "Brazilian picnic").going_count
   ```
2. In `psql` (`docker compose exec db psql -U newcomer newcomer_development`), try inserting a duplicate vote by hand and read the error.
3. Run `bin/rails test test/models/membership_test.rb` and read the four unread scenarios.

**Phase 4b questions**

1. Why does the unread query need the index on `(conversation_id, created_at)` and not just on `conversation_id`?
2. The model validates uniqueness *and* the database has a unique index. Why both?
3. `going_count` starts at 18 for the picnic but only one real person joined. When would that number be wrong, and how would you fix it once real users exist?
4. Checklist colours and icons stay in the web app. What would change if they lived in the database?

## Phase 4c-1 · Sign in and read endpoints

**Core idea:** the browser proves who it is with a cookie it can't read, and each answer is shaped for the screen that asked ([ADR 0019](adr/0019-cookie-sessions.md), [ADR 0020](adr/0020-json-contract-serializers.md)).

```
POST /api/v1/session {emailAddress, password}
  └─ User.authenticate_by → Session row → Set-Cookie: session_id=<signed id>; HttpOnly; SameSite=Lax
GET /api/v1/conversations   (the browser sends the cookie by itself)
  └─ Authentication#resume_session → Current.user → ConversationSerializer → JSON
```

Read in this order: `db/migrate/…_add_authentication.rb` → `app/models/user.rb` → `app/controllers/concerns/authentication.rb` → `sessions_controller.rb` → `app/serializers/application_serializer.rb` → `conversation_serializer.rb` → `Conversation.summaries_for` → `test/controllers/api/v1/`.

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **`has_secure_password`** | `User` | Stores a bcrypt hash, never the password; `authenticate_by` checks it in constant time. |
| **Signed cookie** | `cookies.signed.permanent[:session_id]` | Rails signs the value: the browser can carry it but can't change it. |
| **`httpOnly` / `SameSite=Lax`** | `start_new_session_for` | JavaScript can't read it (XSS); other sites can't send it on POSTs (CSRF). |
| **Server-side sessions** | `sessions` table | Signing out deletes the row, so a copied cookie stops working. |
| **`CurrentAttributes`** | `Current.user` | Per-request global, reset after every request. |
| **Concern** | `Authentication` | Shared controller behaviour: `before_action :require_authentication`. |
| **Opt-out auth** | `allow_unauthenticated_access` | Private by default; public endpoints say so explicitly. |
| **Rate limiting** | `rate_limit to: 10, within: 3.minutes` | Slows password guessing, built into Rails 8. |
| **No account enumeration** | same 401 for both cases | Don't tell attackers which emails exist. |
| **Serializer** | `app/serializers/` | Allow-list of fields, camelCase, one place per resource. |
| **N+1 and how to avoid it** | `voted_answer_ids`, `summaries_for` | Load the data for the whole page at once, not once per item. |
| **Postgres `DISTINCT ON`** | last message per chat | First row of each group, in the order you choose, in one query. |
| **404 instead of 403** | `current_user.conversations.find` | Don't confirm that someone else's chat exists. |
| **Counting queries in a test** | `count_queries` | Proves the chat list doesn't get slower with more chats. |

### Try it

With the API running (`bin/rails server`) and Vite (`npm run dev`):

```bash
J=/tmp/newcomer-cookies
curl -s localhost:5173/api/v1/me                                    # 401: signed out
curl -s -c $J -H 'Content-Type: application/json' \
  -d '{"emailAddress":"allora@newcomer.test","password":"newcomer-demo"}' localhost:5173/api/v1/session
cat $J                                                              # the cookie, marked #HttpOnly_
curl -s -b $J localhost:5173/api/v1/conversations | python3 -m json.tool | head -40
curl -s -b $J -X DELETE localhost:5173/api/v1/session -o /dev/null -w "%{http_code}\n"   # 204
curl -s -b $J localhost:5173/api/v1/me                              # 401 again: the session row is gone
```

The browser keeps its own cookies, separate from curl's: signing in from the app's screen comes in Phase 4d. Meanwhile, watch `log/development.log` to see the queries each request runs.

**Phase 4c-1 questions**

1. Why can't JavaScript read the session cookie, and which attack does that stop?
2. Why do a wrong password and an unknown email return exactly the same response?
3. The chat list runs the same number of queries for 1 or 10 chats. What would the naive version (calling `membership.unread_count` per chat) cost for 50 chats?
4. Why does someone else's chat answer 404 instead of 403?

## Phase 4c-2 · Write endpoints and authorization

**Core idea:** authentication says *who* you are; authorization says *what you may do*. We get it by starting every lookup at the signed-in user, so other people's things simply aren't found ([ADR 0021](adr/0021-authorization-and-idempotent-writes.md)).

```ruby
Conversation.find(id)                     # anyone's chat: a security bug waiting to happen
current_user.conversations.find(id)       # only yours; anything else is a 404
```

Read in this order: `config/routes.rb` (nested and singular resources) → `messages_controller.rb` → `joins_controller.rb` → `ApplicationController#find_or_create_safely!` → `app/models/message.rb` (`author_is_member`) → `app/models/answer_vote.rb` → `test/controllers/api/v1/write_endpoints_test.rb`.

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Authentication vs authorization** | `Authentication` concern vs scoped `find` | Who are you? vs may you do this? |
| **Scoping lookups** | `current_user.questions.find(id)` | The lookup itself is the permission check. |
| **404 instead of 403** | other people's chats and posts | Don't confirm that something you can't see exists. |
| **Defence in depth** | `Message#author_is_member` | The model refuses too, whatever code path tries. |
| **Nested routes** | `/questions/:id/answers` | The URL says what the new record belongs to. |
| **Singular resources** | `resource :join` → `/events/:id/join` | A thing you either have or don't: one per user, no id. |
| **Idempotency** | `POST`/`DELETE` toggles | Doing it twice equals doing it once: safe retries and double taps. |
| **Race conditions** | `find_or_create_safely!` | Two requests at once: the unique index picks the winner. |
| **`find_or_create_by!` vs `create_or_find_by!`** | the helper's comment | The second runs validations first, so it fails before the index can help. |
| **422 with details** | own-answer vote | The rule broken, in a form the app can show. |
| **`destroy` vs `delete`** | `&.destroy!` in toggles | `destroy` runs callbacks, so counter caches go down. |

### Try it

With API and Vite running, signed in with curl as in 4c-1 (`$J` cookie jar, `H='Content-Type: application/json'`):

```bash
B=localhost:5173/api/v1
curl -s -b $J $B/events | python3 -m json.tool | grep -E '"(id|title|going|joinedByMe)"'
curl -s -b $J -H "$H" -X POST   $B/events/<id>/join     # going +1, joinedByMe true
curl -s -b $J -H "$H" -X POST   $B/events/<id>/join     # again: same answer, no duplicate
curl -s -b $J -H "$H" -X DELETE $B/events/<id>/join     # going -1
curl -s -b $J -H "$H" -d '{"message":{"text":"Hi!"}}' $B/conversations/<id>/messages
curl -s -b $J -H "$H" -X PATCH $B/conversations/<id>/read
```

**Phase 4c-2 questions**

1. What's the difference between authentication and authorization? Which file does each?
2. Why is `current_user.conversations.find(id)` safer than `Conversation.find(id)` plus an `if` that checks membership?
3. Why must `POST /events/:id/join` be idempotent? What would go wrong on a slow connection if it weren't?
4. The controller already scopes the chat lookup. Why does `Message` also check membership?

## Phase 4d-1 · Sign in from the app

**Core idea:** data that lives on a server is *borrowed*, not owned. It can be loading, can fail and can go stale, so the app keeps a cache of it and asks again when needed. TanStack Query is that cache ([ADR 0022](adr/0022-server-state-tanstack-query.md)).

```
LoginScreen ── useSignIn().mutate({ emailAddress, password })
                   │  POST /api/v1/session  (Vite proxy → Rails)
                   ▼
              Rails sets the httpOnly cookie, answers the user
                   │
              onSuccess: queryClient.setQueryData(['me'], me)
                   ▼
   every component using useMe() / useOnboarding() re-renders with the user
```

Read in this order: `src/lib/api.ts` → `src/api/queryClient.ts` → `src/api/session.ts` → `src/layouts/RequireAuth.tsx` → `src/screens/onboarding/LoginScreen.tsx` → `src/context/OnboardingContext.tsx` (an old Context turned into an adapter) → `src/screens/onboarding/LocationScreen.tsx`.

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Server state vs client state** | `api/` vs `useState` | Server state is a copy of something the server owns; client state (a draft, an open menu) is yours. |
| **Query** | `useMe()`, `useCities()` | Read data under a key; get `data`, `isPending`, `isError` for free. |
| **Query key** | `['me']` | The cache address. Same key = same data, one request. |
| **Mutation** | `useSignIn()`, `useUpdateMe()` | Write data; get `mutate`, `isPending`, `error`. |
| **`setQueryData`** | `onSuccess` in `session.ts` | Put the server's answer into the cache instead of asking again. |
| **`staleTime` and retries** | `queryClient.ts` | How long data counts as fresh; which failures are worth retrying. |
| **Three-state guard** | `RequireAuth` | Loading, signed out, signed in: each gets its own screen, so Login never flashes. |
| **Redirect with memory** | `state: { from }` | After login, go back to the page that asked for it. |
| **Adapter hook** | `useOnboarding()` | Keep an old interface, change where the data comes from: screens didn't notice. |
| **Uncontrolled form + mutation** | `LoginScreen` | Read values once on submit (FormData); the mutation tracks the request. |
| **Accessible errors** | `PillField` `error`, `role="alert"` | `aria-invalid` + `aria-describedby`; alerts are read as they appear. |
| **`autocomplete` for passwords** | `current-password` / `new-password` | Lets password managers fill or suggest the right thing. |
| **Dev-only code** | `import.meta.env.DEV` | Vite removes the block from production builds (the demo hint, the devtools). |

### Try it

1. `docker compose up -d db`, `bin/rails server` in `apps/api`, `npm run dev` in `apps/web`.
2. Open http://localhost:5173/hub: you land on Login. Sign in with the demo hint under the button.
3. Open the TanStack Query devtools (the small button at the bottom left) and find the `["me"]` query.
4. DevTools → Application → Cookies: `session_id` is marked HttpOnly. In the Console, `document.cookie` doesn't show it.
5. Profile → Settings → Sign out, then try `/hub` again.
6. "Create an account" with a password of 5 characters: read the error under the field (it came from the API's 422).

**Phase 4d-1 questions**

1. Why does `useMe()` return `null` for a 401 instead of throwing an error?
2. What would the user see if `RequireAuth` had no loading state?
3. After signing in we call `setQueryData(['me'], me)` instead of refetching `/me`. Why?
4. `useOnboarding()` kept the same return shape. What did that save us in this phase?


## Phase 4d-2 · Hub, Deals and Meetups from the API

**Core idea:** don't make people wait for the server to agree with a tap. Change the cache first, send the request, and undo the change if the server says no. That's an **optimistic update** ([ADR 0023](adr/0023-optimistic-updates.md)).

```
tap "I'm in"
   │
   ├─ onMutate   cancel refetches · save the cache · patch every ['events', …] entry ─► map, Home, Chat, Profile update now
   │
   ├─ POST /api/v1/events/walk/join ...... (the network takes its time)
   │
   ├─ onError    put the saved cache back  (only if it failed)
   └─ onSettled  invalidate ['events'] ─► refetch: the server has the last word
```

Read in this order: `src/api/optimistic.ts` → `src/api/checklist.ts` (the shortest full example) → `src/screens/hub/HubScreen.tsx` → `src/api/events.ts` (key family, `placeholderData`) → `src/screens/home/HomeScreen.tsx` (`MeetupFeedCard`) → `src/lib/look.ts`.

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Optimistic update** | `useToggleStep`, `useToggleSave`, `useToggleJoin` | Update the screen before the server answers; roll back on error. |
| **`onMutate` / `onError` / `onSettled`** | the three toggle hooks | Before the request, if it fails, and always at the end. `onMutate` returns the context `onError` receives. |
| **`cancelQueries`** | `patchCache` | Stops a refetch in flight so an old answer can't overwrite the patch. |
| **Query key families** | `['events', 'list' \| 'detail', …]` | Keys are hierarchical: `['events']` matches every key that starts with it. |
| **`setQueriesData`** | `patchCache` | Patch many cached queries at once (plural), not just one key. |
| **`invalidateQueries`** | `onSettled` | Mark data stale and refetch what's on screen. |
| **`select`** | `useChecklist`, `useEvents` | Derive from cached data on the way out; the cache keeps the server's shape. |
| **`placeholderData`** | `useEvent` | Show the copy already in a list while the single item loads. |
| **`enabled`** | `useEvent(c.eventId)` | Don't run a query until it has what it needs. |
| **Per-call callbacks** | `toggleStep.mutate(vars, { onError })` | The hook handles the cache; the screen decides what to tell the user. |
| **Hooks can't be conditional** | `MeetupFeedCard` | Move the hook into a component you render conditionally. |
| **Discriminated union for UI state** | `ToastState` in the Hub | `{ kind: 'undo' } \| { kind: 'error' }`: TypeScript knows which fields exist. |
| **Time zones** | `formatWhen`, `config.time_zone` | Store UTC, show the time of the place where the event happens. |

### Try it

1. Pull, then in `apps/api`: `bin/rails db:migrate` and `bin/rails db:seed`.
2. Hub: tick a step. In DevTools → Network, set throttling to "Slow 3G" and tick again: the row changes at once, the request finishes later.
3. Stop Rails (`Ctrl+C`) and tick a step: it flips, then flips back, and the toast says "Couldn't save that".
4. Meetups: "I'm in" on a meetup, then open the Profile's Saved tab and Home: it's joined everywhere. In the devtools, watch the `["events", …]` queries refetch.
5. Sign in as a new account: the checklist starts empty, nothing saved, nothing joined.

**Phase 4d-2 questions**

1. Why does `patchCache` call `cancelQueries` before patching?
2. What does the user see if `onError` didn't roll back, and why does `onSettled` still refetch after a success?
3. Why patch `joinedByMe` in the cache and compute "Joined" and "5 interested" in `select`, instead of caching the finished text?
4. `useEvent` uses `placeholderData` from the list. What does the Home card show without it, the first time?

## Phase 4d-3 · Q&A, Chat and Profile from the API

**Core idea:** once every screen reads the same cache, the app needs no "drawers" of its own. Each screen asks for what it shows (`useQuestions`, `useConversation`, `useMe`), and a change made on one screen reaches the others through the cache: post an answer and the Profile's count follows.

```
Before (Phase 3)                          Now (Phase 4d)
main.tsx                                  main.tsx
└─ Onboarding / Checklist / Saved /       └─ QueryClientProvider  (one cache)
   Community / Chat providers                └─ RouterProvider
   └─ each one: useLocalStorage + mocks         every screen: useXxx() → /api/v1/…
```

Read in this order: `src/api/questions.ts` (`useAddAnswer`: `setQueryData` + `invalidateQueries`) → `src/screens/home/QuestionThreadScreen.tsx` → `src/api/chat.ts` (optimistic send with a temporary id) → `src/screens/chat/ChatThreadScreen.tsx` → `src/screens/profile/ProfileScreen.tsx`.

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **`setQueryData` with an updater** | `useAddAnswer`, `useMarkRead` | `setQueryData(key, (old) => new)`: change a cached value from its previous value. |
| **Write, then invalidate what depends on it** | `useAskQuestion` | The new thread goes in the cache; lists and counts elsewhere are marked stale. |
| **Temporary ids** | `useSendMessage` | A negative id marks a message the server hasn't confirmed; the refetch replaces it. |
| **`isPlaceholderData`** | the thread screen | Tells you the screen is showing borrowed data (the feed's copy), so you can say "Loading answers…". |
| **`removeQueries`** | `useDeleteQuestion` | Drop a cache entry that no longer exists on the server. |
| **Stable `mutate`** | `useMarkRead` in an effect | `mutate` keeps the same identity between renders, so it's safe in a dependency list. |
| **Ids from the server** | `/chat/7`, `/home/questions/12` | URL params are strings: `Number(id)` before using them as cache keys. |
| **Empty states** | Chat, Profile | A new account sees a friendly sentence, not a blank screen. |

### Try it

1. Pull, then in `apps/api`: `bin/rails db:migrate` and `bin/rails db:seed`.
2. Home: ask a question. The thread opens at once; in the devtools, find `["questions", "detail", …]` already filled.
3. Answer it, then open the Profile: Answers went up by one.
4. Open a chat with an unread badge, go back: the badge is gone. Send a message with "Slow 3G" on: watch "Sending…" turn into a time.
5. Create a new account and visit every tab: everything starts empty.

**Phase 4d-3 questions**

1. `useAddAnswer` uses `setQueryData` for the thread but `invalidateQueries` for the lists. Why not the same for both?
2. What would go wrong if two optimistic messages had the same temporary id?
3. Why does the thread screen check `isPlaceholderData` before saying "No answers yet"?
4. With no contexts left, where does "who am I" live, and how does a screen get it?

## Phase 4e · Live chat

**Core idea:** HTTP is a question and an answer: the browser asks, the server answers, the line hangs up. A **WebSocket** stays open, so the server can speak first. Action Cable is Rails' way to keep those lines open and send messages down them ([ADR 0024](adr/0024-live-chat-action-cable.md)).

```
Camilla sends "Hi"          Rails                                   Your browser
──────────────────► Message.create! ── after commit ──► ChatChannel.broadcast_to(you)
                                                              │ WebSocket /cable
                                                              ▼
                                   api/realtime.ts received() ─► setQueryData(…)
                                                              ▼
                                   open thread, chat list and badge re-render
```

Read in this order: `apps/api/app/channels/application_cable/connection.rb` → `chat_channel.rb` → `app/models/message.rb` (`broadcast_to_members`) → `apps/web/src/api/realtime.ts` → `layouts/RequireAuth.tsx`.

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **WebSocket** | `/cable` | A connection that stays open in both directions. |
| **Channel / stream** | `ChatChannel`, `stream_for current_user` | A named pipe on the socket; you only hear the streams you're subscribed to. |
| **Broadcast** | `ChatChannel.broadcast_to(member, payload)` | Send one payload to everyone listening on a stream. |
| **`after_create_commit`** | `Message` | Run after the transaction is saved for good, never for a rolled-back row. |
| **Pub/sub adapter** | `config/cable.yml` | How broadcasts travel between processes; here Postgres `LISTEN/NOTIFY`. |
| **Origin check** | `allowed_request_origins` | WebSockets skip CORS, so Rails checks which site opened the socket. |
| **Socket → cache** | `receiveMessage` in `realtime.ts` | Push data into the same TanStack Query entries REST filled; screens don't know where it came from. |
| **De-duplication** | `list.some((m) => m.id === message.id)` | The same message can arrive by REST and by socket: keep one. |
| **Effect cleanup** | `return () => subscription.unsubscribe()` | Close what the effect opened (sign out, next user). |

### Try it

1. `bin/rails server` in `apps/api` and `npm run dev` in `apps/web`; sign in as the demo account and open Chat.
2. In another terminal, in `apps/api`: `bin/rails "chat:say[camilla,Hello live!]"`. Watch Camilla's row jump to the top with a badge.
3. Open that chat and run it again: the message appears in the thread and the badge stays at 0.
4. DevTools → Network → WS → `/cable` → Messages: see the frames arrive.
5. Stop Rails: the app keeps working on what's cached; start it again and the socket reconnects by itself.

**Phase 4e questions**

1. Why one stream per person instead of one per conversation?
2. What could go wrong if the broadcast ran in `after_create` instead of `after_create_commit`?
3. Your own message arrives twice: once from the POST, once from the socket. Where is the duplicate removed?
4. Why do WebSockets need an origin check when the API already has the JSON-only rule for CSRF?

## Phase 5a · Ready to deploy

**Core idea:** in development one server (Vite) pretended the web app and the API were one site. In production they are two hosts, and the browser draws a hard line between *sites*: cookies don't cross it. The deploy keeps REST on one site (Vercel forwards `/api`) and gives the WebSocket, which can't be forwarded, a short-lived ticket ([ADR 0025](adr/0025-deploy-vercel-render.md), steps in [DEPLOY.md](DEPLOY.md)).

```
                 same site: cookie sent                       other site: no cookie
Browser ──► app.vercel.app/api/v1/me ──rewrite──► Render      Browser ──► wss://api.onrender.com/cable?token=…
                         │                                                   ▲
                         └─ POST /api/v1/cable_token  ─► { token }  ─────────┘ (valid for 1 minute)
```

Read in this order: `render.yaml` → `apps/api/bin/render-build.sh` → `apps/api/app/controllers/api/v1/cable_tokens_controller.rb` → `app/channels/application_cable/connection.rb` → `apps/web/vercel.json` → `apps/web/src/api/realtime.ts` (`refreshTicket`, `getConsumer`).

### New concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Site vs origin** | ADR 0025 | `app.vercel.app` and `api.onrender.com` are different sites; `app.x.com` and `api.x.com` are one site. |
| **Reverse proxy (rewrite)** | `vercel.json` | Vercel fetches `/api/*` from Render for you; the browser never sees Render's address. |
| **SPA fallback** | the `/(.*)` → `/index.html` rewrite | Any URL loads the app; React Router picks the screen. Without it, reloading `/chat/7` is a 404. |
| **Signed, expiring ids** | `signed_id(purpose:, expires_in:)` | A tamper-proof ticket Rails can check without storing it anywhere. |
| **Purpose** | `purpose: :cable` | A ticket made for the socket can't be used as anything else. |
| **Infrastructure as code** | `render.yaml` | The servers are described in the repo, reviewed in PRs like code. |
| **Build-time env vars** | `VITE_CABLE_URL`, `env.d.ts` | Vite bakes them into the bundle: public by definition, never secrets. |
| **Runtime env vars** | `APP_ORIGIN`, `SECRET_KEY_BASE` | Read by Rails when it starts; secrets live here, not in the repo. |
| **Cold start** | free Render plan | A sleeping server takes time to answer its first request. |
| **Log filtering** | `filter_parameters` | `?token=` shows as `[FILTERED]` in the logs. |

### Try it

1. Follow [DEPLOY.md](DEPLOY.md) to put your own copy online.
2. On the live site, DevTools → Network: `/api/v1/me` goes to your Vercel host; the WS row goes to Render with `?token=`.
3. Copy that token and try it again after two minutes (e.g. with `wscat`): refused.
4. Reload on `/chat/…`: the app loads (SPA fallback).

**Phase 5a questions**

1. Why does REST work with the cookie but the WebSocket needs a ticket?
2. What could someone do with a leaked ticket, and for how long?
3. Why is `VITE_CABLE_URL` fine to expose, but `SECRET_KEY_BASE` must never be in the repo?
4. With a custom domain (`app.` and `api.`), what could we remove?
