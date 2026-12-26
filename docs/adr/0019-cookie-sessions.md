# 0019. Sign in with a signed, httpOnly session cookie

- **Status:** Accepted
- **Date:** 2026-12-26
- **Deciders:** Pedro Barbosa

## Context

From Phase 4c every private endpoint needs to know who is calling. The React app runs in a browser and, through Vite's proxy (ADR 0017), talks to the API on the same origin.

Options considered:

1. **Session cookie** set by Rails: signed, `httpOnly`, backed by a `sessions` table. The shape of Rails 8's authentication generator.
2. **Bearer token** returned by the API, stored by React (localStorage) and sent in an `Authorization` header.

## Decision

Option 1.

- **Signed:** the cookie holds only a `Session` id, signed with the app's secret, so it can't be forged or edited.
- **`httpOnly`:** JavaScript can't read it. An XSS bug or a compromised npm package can't steal the session (a token in localStorage is one `getItem` away).
- **`SameSite=Lax`:** the browser doesn't send it on POST/PATCH/DELETE coming from other sites. With JSON-only write endpoints (a cross-site form can't send `application/json` without a CORS preflight, which we don't allow), this covers CSRF without a token dance.
- **`Secure`** in production: HTTPS only.
- **Server-side sessions:** each sign-in is a row; signing out deletes it, so a copied cookie stops working. "Sign out of all devices" is `user.sessions.destroy_all`.
- **Passwords:** `has_secure_password` (bcrypt), minimum 8 characters, `authenticate_by` (constant-time comparison).
- **No account enumeration:** wrong password and unknown email return the same 401.
- **Rate limits** on sign-in and sign-up (`rate_limit`, 10 per 3 minutes per IP).
- **API mode** leaves cookies out, so we add back only `ActionDispatch::Cookies`, no server-side session store.

## Consequences

- Good: the React app doesn't handle credentials at all; `fetch` sends the cookie automatically on the same origin.
- Good: sessions can be listed and revoked on the server.
- Cost: cookies are tied to browsers. A future native mobile app would need tokens; it can get them as an addition without changing the web flow.
- Cost: production must serve app and API from the same site (or configure CORS with credentials deliberately).
- The demo credentials in `db/seeds.rb` (`allora@newcomer.test` / `newcomer-demo`) are for development and test; the seed aborts in production.
