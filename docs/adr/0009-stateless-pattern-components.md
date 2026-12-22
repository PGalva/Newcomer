# 0009. Pattern components are stateless: data in, events out

- **Status:** Accepted
- **Date:** 2026-12-22
- **Deciders:** Pedro Barbosa

## Context

Phase 2b components carry user interactions: a checklist step toggles done, a meetup can be joined, a deal can be saved. The same facts are read in several places: the Hub's ProgressCard counts done steps, the Profile lists saved deals, the map sheet and the Home feed both show joined meetups.

## Options considered

1. **Each component keeps its own state** (`useState` inside StepRow, EventRow, DealCard) — simplest to write, but two components showing the same fact drift apart, and the ProgressCard can't know what StepRow did.
2. **Stateless components; the parent owns the state** ("lifting state up") — components receive values (`state`, `joined`, `saved`) and report taps (`onToggle`, `onToggleJoin`, `onToggleSave`).

## Decision

Option 2 for every pattern/card component. Rules that follow from it:

- **Derive, don't store.** Anything computable from props is computed during render: "next" step = first step not done; ProgressCard ratio = done/total; ChatRow "unread" = `unreadCount > 0`; EventRow count includes the user when joined.
- **One prop per fact.** Figma variants that are consequences of data (`Unread`, `Active`, `Joined`) become derived values, not extra props that could contradict the data.
- **Variants with different data use a discriminated union** (QuestionCard `variant: 'answer' | 'scam' | 'meetup'`), so a variant can't be rendered without the data it needs.
- **Navigation rows render router links** (`to` prop on ChatRow, ArchTile), because the URL is the state of "which conversation is open".

## Consequences

- Good: Phase 4 can move state into a store or the back end without touching these components.
- Good: every story can show any state just by setting args.
- Cost: screens must wire `state` + handler for each interactive component (more code in Phase 3).
