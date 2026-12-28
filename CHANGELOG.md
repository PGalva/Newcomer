# Changelog

What changed in each phase, in plain language. Technical reasons live in [`docs/adr/`](docs/adr/README.md).

## Phase 5a · Ready to deploy — 2026-12-28

- **Deploy files:** `render.yaml` creates the API and its database on Render; `apps/web/vercel.json` builds the web app on Vercel and forwards `/api` to Render. Step by step in [docs/DEPLOY.md](docs/DEPLOY.md), reasons in [ADR 0025](docs/adr/0025-deploy-vercel-render.md).
- **Sign-in across two sites:** REST goes through Vercel, so the session cookie keeps working; the live chat opens with a one-minute ticket.
- **Demo content online:** loaded on each deploy, with a demo password you choose (never the local one).
- **Free plans:** the API sleeps after 15 idle minutes and the free database lasts 30 days (see DEPLOY.md).

## Phase 4e · Live chat — 2026-12-28

- **Messages arrive live** ([ADR 0024](docs/adr/0024-live-chat-action-cable.md)): when a neighbour writes, the open chat shows it at once, the chat list moves that conversation to the top and the unread badge goes up. No reload, no reopening.
- **Same sign-in:** the live connection uses the session cookie you already have; other websites can't open it.
- **Try it without a second person:** `bin/rails "chat:say[arfat,Are you coming on Saturday?]"` in `apps/api` sends a message as Arfat to the demo account.
- **No Redis needed:** Postgres carries the live messages in development and production.

## Phase 4d-3 · Q&A, Chat and Profile from the API — 2026-12-28

- **Every screen reads the API now.** No more demo data or `localStorage` in the app; mocks were removed (Storybook stories never used them).
- **Q&A:** the feed, asking, answering and Helpful all go through the API. Helpful changes at once (optimistic) and you can't mark your own answer.
- **Chat:** your conversations, unread badges, messages, sending and sharing a meetup. Your message appears at once with "Sending…". New messages from others appear when you reopen the chat; live delivery is Phase 4e.
- **Profile:** stats, neighbourhoods and interests come from your account; the Questions tab lists what you asked and answered.
- **New accounts start empty and honest:** no chats, no questions, no chips, with friendly empty states.
- **Removed:** the "Reset demo data" menu item (nothing is stored in the browser any more).
- **API:** `users.neighbourhoods` and `users.interests`, activity counts on `GET /me`, `GET /questions?mine=asked|answered`. Run `bin/rails db:migrate` and `bin/rails db:seed` after pulling.
- ADRs 0010, 0011, 0013 and 0014 (the localStorage contexts) are now superseded by ADR 0022.

## Phase 4d-2 · Hub, Deals and Meetups from the API — 2026-12-28

- **Your checklist is yours:** the Survival Hub reads your steps from the API; ticking, unticking and Undo save to your account and survive a reload or another device.
- **Deals and meetups are real:** the deals list and the heart, the meetups map and "I'm in" all read and write the API.
- **Instant taps** ([ADR 0023](docs/adr/0023-optimistic-updates.md)): the screen changes before the server answers and goes back by itself if the server refuses; the Hub says "Couldn't save that".
- **One meetup, every screen:** joining on the map also shows on Home, in Chat and in the Profile's Saved tab.
- **Meetup times in Vancouver time**, wherever you open the app from.
- **Loading and error states** for the checklist, deals and meetups, each with "Try again".
- **API:** meetups have readable ids (`/events/walk`), and `GET /events/:slug` and `GET /events?joined=true` are new. Run `bin/rails db:migrate` and `bin/rails db:seed` after pulling.

## Phase 4d-1 · Sign in from the app — 2026-12-28

- **Real accounts in the app:** Login signs in against the API, "Create an account" signs up, Profile → Settings → Sign out ends the session on the server. The session survives a reload; signed-out visitors are sent to Login and come back where they were going.
- **Location saves to your account:** the city list comes from the API and Continue stores city and arrival with your profile.
- **Loading and error states:** a loading screen while the app checks who you are, a "Try again" screen when the server can't be reached, and API errors shown under each field.
- **TanStack Query** holds everything that comes from the server ([ADR 0022](docs/adr/0022-server-state-tanstack-query.md)); its devtools panel (development only) shows the cache live.
- **Changes vs Figma:** Login asks for email and password; the Mobile field and the "or" divider are gone.
- Hub, Deals, Meetups, Home, Chat and Profile still showed the demo data until Phases 4d-2 and 4d-3.

## Phase 4c-2 · Write endpoints and authorization — 2026-12-27

- **Every write the screens need:** ask, answer, delete your own question or answer, mark helpful, join or leave a meetup, save a deal, tick a checklist step, send a message or share a meetup in a chat, mark a chat read, edit your profile.
- **Authorization by scoping** ([ADR 0021](docs/adr/0021-authorization-and-idempotent-writes.md)): every lookup starts at the signed-in user. Someone else's chat, question or answer is a 404, and nothing is written.
- **Rules in the models:** nobody can mark their own answer as helpful; only members can post in a chat.
- **Idempotent toggles:** tapping Join (or Save, or Helpful) twice changes nothing; each answer carries the new state.
- **Docker:** the database comes back by itself when Docker restarts (`restart: unless-stopped`).
- **65 tests**, all through the real endpoints.

## Phase 4c-1 · Sign in and read endpoints — 2026-12-26

- **Accounts and sessions** ([ADR 0019](docs/adr/0019-cookie-sessions.md)): sign up, sign in and sign out. The browser keeps a signed, httpOnly cookie that JavaScript can't read; signing out ends the session on the server. Wrong password and unknown email get the same answer, and sign-in is rate limited.
- **Read endpoints**: cities, questions and threads, meetups, chats with their messages, deals and the checklist. Each item says what it means to you (`unreadCount`, `joinedByMe`, `savedByMe`, `helpfulByMe`, `done`).
- **The JSON contract** ([ADR 0020](docs/adr/0020-json-contract-serializers.md)): plain Ruby serializers in camelCase, matching the web app's types. Only listed fields leave the API.
- **Fast chat list**: one query for every unread badge and one for every last message, however many chats you have (a test checks it).
- Demo login for local development: `allora@newcomer.test` / `newcomer-demo`.
- **45 tests**; the web app doesn't call these endpoints yet (Phase 4d).

## Phase 4b · Data model — 2026-12-26

- **14 tables** for everything the web app shows: cities, people, questions, answers and helpful votes, meetups and who joined them, conversations, memberships and messages, deals and saved deals, checklist steps and completions ([ADR 0018](docs/adr/0018-data-model.md)).
- **Unread messages come from `last_read_at`**, the same idea as the web app's `readAt`: the database stores when you read a chat and counts what came after.
- **One helpful vote per person**, guaranteed by the database, and undoable.
- **Seeds reproduce every mock:** `bin/rails db:seed` creates the same people, chats (Arfat 2 unread, Seawall walk 5), meetups, deals and checklist as the screens. Meetup dates are always "next Saturday", so the demo never goes stale.
- **24 model tests** cover the rules: unread counting, counters staying in sync, duplicates refused even when validations are skipped.
- Nothing changes in the app yet: screens switch to the API in Phase 4d.

## Phase 4a · Monorepo, Rails API, PostgreSQL, CI — 2026-12-26

- **One repository, two apps:** the React app moved to `apps/web` (history kept), and a Rails 8.1 API lives in `apps/api` ([ADR 0017](docs/adr/0017-monorepo.md)).
- **Rails API + PostgreSQL 17** ([ADR 0016](docs/adr/0016-rails-api-postgres.md)). The database runs with `docker compose up -d db`; no configuration needed on a fresh clone.
- **`GET /api/v1/health`** answers whether the API and the database are up. In development the web app reaches it through Vite's proxy at `localhost:5173/api/v1/health`.
- **CI on every PR:** type check and build for the web app; RuboCop, Brakeman, gem audit and tests for the API.
- **Security:** Ruby pinned to 3.3.14+, because Brakeman flags older 3.3 releases for CVE-2026-132825.
- Nothing changes in the app yet: screens still read localStorage until Phase 4d.

## Phase 3c-2 · Chat, Group chat, Profile — 2026-12-23

- **Chat & groups:** group tiles, message-requests banner and conversations, ordered by the latest message with unread badges ([ADR 0014](docs/adr/0014-chat-context.md)).
- **One chat screen** for groups, direct messages and meetup chats: day pills, bubbles, sending, and "+" to share a meetup into the chat.
- **Shared meetups:** "Join" on Camila's Brazilian picnic is the same action as on the map, and the picnic is now on the map too.
- **Profile:** stats, Saved / Groups / Questions tabs, all derived from what you did elsewhere in the app ([ADR 0015](docs/adr/0015-profile-derived-state.md)). Settings → "Reset demo data" starts over.
- **Fixes vs Figma:** Chat's "See all" opens the Profile's Groups tab; the profile shows your real numbers instead of fixed ones.
- Camila Souza and Luana Ribeiro have no exported photo yet, so their avatars show initials.
- Evidence: [`docs/screenshots/phase-3c2-figma-vs-code.png`](docs/screenshots/phase-3c2-figma-vs-code.png).

## Phase 3c-1 · Community: Home, Meetups map, Question thread — 2026-12-23

- **Home:** Q&A feed with filters, a composer that posts a question and opens it, and the floating Ask button.
- **Question thread:** answers sorted by most helpful or most recent, Helpful and Reply, new answers, report and copy-link menu.
- **Meetups map:** a real map (MapLibre + OpenFreeMap) with host-photo pins and a draggable bottom sheet; joining from the feed shows "Joined" on the map ([ADR 0012](docs/adr/0012-maplibre-openfreemap.md)).
- **State:** `CommunityContext` for questions and answers ([ADR 0013](docs/adr/0013-community-context.md)).
- **Performance:** the map library loads only when the map screen opens.
- **Fixes vs Figma:** the floating Ask button covered the last card's "I'm in"; the meetup card footer shows "N interested".
- **Found in review:** the live map never loaded ("Worker failed to load"). MapLibre 6 runs in a Web Worker whose file Vite must be told about (`setWorkerUrl` + a `?url` import). Small tile errors no longer replace a working map, the fallback has "Try again", and the map frames every meetup between the filters and the sheet.
- Evidence: [`docs/screenshots/phase-3c1-figma-vs-code.png`](docs/screenshots/phase-3c1-figma-vs-code.png) (the screenshot shows the offline fallback; the live map needs network access to OpenFreeMap).

## Phase 3b · Survival Hub and Deals — 2026-12-22

- **Survival Hub:** progress ring, Next step card with "What you'll need", the 7-step checklist, Watch out alerts and the emergency card. Ticking a step updates the ring and moves the next step.
- **Stores, discounts & tips:** search, category filters, tabs and saveable deal cards.
- **State:** `ChecklistContext` and `SavedContext`, independent from onboarding and kept after reload ([ADR 0011](docs/adr/0011-independent-contexts.md)).
- **Navigation:** fixed BottomNav on all tab screens; Home, Chat and Profile show a "soon" screen until 3c; unknown URLs go back to the start.
- **Fixes:** long deal names wrap instead of being cut; saved heart in pink as in Figma.
- **From Pedro's review:** the next checklist step is labelled "Next step" (the orange ring alone looked inconsistent), and unticking a done step shows an Undo toast instead of silently erasing progress. The Toast is a new component, not in Figma.
- Evidence: [`docs/screenshots/phase-3b-figma-vs-code.png`](docs/screenshots/phase-3b-figma-vs-code.png) (Figma left, code right).

## Phase 3a · Onboarding screens — 2026-12-22

The app has real screens and navigation for the first time.

- **Screens:** Splash → Welcome (3 slides) → Login → Location, wired like the Figma prototype; `/hub` placeholder.
- **Routing:** React Router with a shared `AppShell` layout (390px column on desktop).
- **State:** name, city and arrival saved in a React Context and kept after reload ([ADR 0010](docs/adr/0010-onboarding-context-localstorage.md)).
- **Images:** flags, login illustration, Allora and avatars exported from Figma (1x).
- **Figma fixes:** "Arrived in BC" label overflowed its fixed width; Splash logo weight corrected to 700.
- **Accessibility:** city list and arrival chips are radio groups; the search field and city list have distinct names (found by the end-to-end test).
- Evidence: [`docs/screenshots/phase-3a-onboarding-flow.png`](docs/screenshots/phase-3a-onboarding-flow.png).

## Phase 2b · Pattern and card components — 2026-12-22

The remaining 9 components from `02 Components`, built on top of the 2a core components.

- **Patterns:** StepRow, AlertCard, EventRow, ChatRow, ArchTile.
- **Cards:** QuestionCard, DealCard, EmergencyCard, ProgressCard.
- **Architecture:** interactive components hold no state; the screen owns it and passes it down ([ADR 0009](docs/adr/0009-stateless-pattern-components.md)).
- **Accessibility:** checklist rows are checkboxes, the progress ring is a progressbar, Join/Save are toggle buttons with specific labels, emergency numbers are one-tap `tel:` links.
- **Known gap:** photos (events, groups, avatars) and two decorative Figma ellipses can't be downloaded from Figma in this environment; components show placeholders until Phase 3 exports the images.
- Evidence: [`docs/screenshots/phase-2b-pattern-components.png`](docs/screenshots/phase-2b-pattern-components.png).

## Phase 2a · Core components — 2026-12-19

The first 8 building blocks from the Figma page `02 Components › Core components`, each with every Figma variant and a Storybook page.

- **Storybook** catalog: `npm run storybook` ([ADR 0006](docs/adr/0006-storybook-component-catalog.md)).
- **Components:** Button, IconButton, Chip, LocationPill, FieldLabel + PillField, Avatar, UnderlineTabs, BottomNav (+ Logo story).
- **Icons:** the 27 Figma icons mapped to lucide-react ([ADR 0007](docs/adr/0007-lucide-icons.md)).
- **Accessibility built in:** icon buttons require a label, 44px tap areas, keyboard-navigable tabs, avatar fallbacks.
- **Fix:** `cn()` was silently dropping text colors next to Figma text styles; found during visual review against Figma.
- Evidence: [`docs/screenshots/phase-2a-core-components.png`](docs/screenshots/phase-2a-core-components.png).

## Phase 1 · Design tokens — 2026-12-19

- All Figma variables (colors, gradients, radii, shadows, text styles) as CSS variables wired to Tailwind v4 ([ADR 0002](docs/adr/0002-design-tokens-as-css-variables.md)).
- `Logo` with Default / Large / Splash variants.
- Temporary token showcase page in `App.tsx`.

## Phase 0 · Setup — 2026-12-19

- Vite + React 19 + TypeScript project ([ADR 0001](docs/adr/0001-react-vite-typescript.md)).
