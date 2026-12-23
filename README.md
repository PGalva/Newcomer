# Newcomer

A hyper-local community app for people who just moved to a new city: a survival checklist for the first weeks, a Q&A feed with neighbours who have "been there", meetups, local deals and group chats. First city: West Vancouver, BC.

Designed in Figma, built by Pedro Barbosa (UX Engineer) as a design-to-code case study.

## Stack

React 19 · Vite · TypeScript · Tailwind CSS v4 · shadcn/ui conventions (Radix primitives) · lucide-react · React Router · MapLibre GL JS · Storybook 11

Mobile-first at 390px, touch targets ≥ 44px, text contrast ≥ 4.5:1.

## Run it

```bash
npm install
npm run dev              # app on http://localhost:5173
npm run storybook        # component catalog on http://localhost:6006
npm run build            # type-check + production build
npm run build-storybook  # static catalog in storybook-static/
```

## How the project is documented

| Where | What |
|---|---|
| [`CHANGELOG.md`](CHANGELOG.md) | What changed in each phase, in plain language |
| [`docs/adr/`](docs/adr/README.md) | Architecture Decision Records: why each technical choice was made |
| [`docs/LEARNING.md`](docs/LEARNING.md) | Study guide: React concepts introduced in each phase, with questions |
| Pull requests | One branch + PR per phase, one commit per component |

## Roadmap

- [x] Phase 0 · Setup
- [x] Phase 1 · Design tokens from Figma
- [x] Phase 2a · Core components + Storybook
- [x] Phase 2b · Pattern and card components
- [x] Phase 3a · Onboarding screens (Splash, Welcome, Login, Location)
- [x] Phase 3b · Survival Hub and Deals
- [x] Phase 3c-1 · Home, Meetups map, Question thread
- [x] Phase 3c-2 · Chat, Group chat, Profile
- [ ] Phase 4 · State and mock data
- [ ] Back end · Database

## Design source

Figma file `Newcomer` (v2): `01 Foundations` → tokens, `02 Components` → `src/components/ui`, `03 Flows` → screens. Each component and story names its Figma node ID.
