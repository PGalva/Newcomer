# 0001. Use React + Vite + TypeScript as the front-end stack

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Pedro Barbosa

## Context

Newcomer is a mobile-first web app (390px) designed in Figma, to be built by one person who is also learning React. The design is component-based (Figma components with variants), and the stack must be employable knowledge for a UX Engineer portfolio.

## Options considered

1. **React + Vite + TypeScript** — the most common hiring stack; Vite gives instant dev server and HMR; TS catches prop mistakes that mirror Figma variants.
2. **Next.js** — routing and SSR built-in, but SSR/server components add concepts we don't need for a client-only prototype, and it couples us to a deploy model early.
3. **Vue / Svelte** — lighter, but smaller job market and less overlap with the existing shadcn/ui workflow.

## Decision

React 19 + Vite + TypeScript, client-side rendered, with React Router for navigation.

## Consequences

- Good: one concept to learn at a time (components → props → state → routing).
- Good: TypeScript turns Figma variant names into compile-time checks.
- Cost: no SSR/SEO out of the box. Acceptable: the app lives behind a login.
- Note: `npm run dev` does **not** type-check; `npm run build` (`tsc -b`) does. CI must run the build.
