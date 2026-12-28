# 0025. Deploy: web on Vercel, API and Postgres on Render, a ticket for the socket

- **Status:** Accepted
- **Date:** 2026-12-28
- **Deciders:** Pedro Barbosa

## Context

Phase 5 puts Newcomer online. The portfolio already lives on Vercel. The API needs a host that runs Rails, Postgres and long-lived WebSockets (ADR 0024). Budget: free to start.

Sign-in is a signed, httpOnly, `SameSite=Lax` cookie (ADR 0019). `*.vercel.app` and `*.onrender.com` are different *sites* for the browser, so a cookie set for one is never sent to the other.

Options considered:

1. **Vercel for the web app, Render for the API**, connected by a Vercel rewrite for REST and a short ticket for the socket.
2. **Everything on one host** (Rails serves the React build): one origin, no cookie trick, but doesn't use Vercel.
3. **Vercel + Render behind a custom domain** (`app.` and `api.` of one domain are the same site): the cookie works everywhere, but needs a domain and DNS.

Hosts for the API: Render free (sleeps after 15 min idle, free Postgres expires after 30 days), Render paid (about US$14.50/month always on), Railway Hobby (US$5/month including US$5 of usage).

## Decision

Option 1, on Render's free plans.

- **REST through Vercel.** `vercel.json` rewrites `/api/*` to the Render API. The browser only ever talks to the Vercel site, so the session cookie is first-party and every REST call carries it, like in development with Vite's proxy (ADR 0017).
- **The WebSocket goes straight to Render**, because Vercel rewrites don't forward a WebSocket to another server. There the cookie isn't sent, so the app first calls `POST /api/v1/cable_token` (through Vercel, cookie included) and opens `wss://…/cable?token=…`.
- **The ticket** is `user.signed_id(purpose: :cable, expires_in: 1.minute)`: signed with `SECRET_KEY_BASE`, names one user, useless for anything but the socket, dead after a minute. `token` is in Rails' `filter_parameters`, so logs show `[FILTERED]`. The origin check (`APP_ORIGIN`) still applies.
- **Infrastructure as code:** `render.yaml` (Blueprint) declares the web service and the database; `bin/render-build.sh` bundles, migrates and, with `SEED_DEMO=1`, reseeds the demo (the free plan has no shell).
- **Demo account in production** only with `SEED_DEMO=1` and a `DEMO_PASSWORD` of 12+ characters chosen by the owner; the local `newcomer-demo` never leaves development.

## Consequences

- US$0 to run. The first visit after 15 idle minutes waits about a minute while the API wakes; the database must be upgraded or recreated every 30 days.
- Two deploy targets, both from `main`. Live chat works on the production URL only (`APP_ORIGIN` names one origin); PR previews still work over REST.
- Moving to option 3 later is configuration only: set the cookie domain and drop the ticket path; the code for both paths already exists.
