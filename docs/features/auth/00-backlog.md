# Auth — Backlog

## Context
Email + password authentication for VECTA Train: visitors create an account, sign in, stay signed in, and land on the existing home page (today a placeholder; it becomes the dashboard), gated behind auth. Bare minimum scope — email verification and password reset are deliberately excluded (noted as future additions).
Stack: existing — Vite/React SPA + Fastify/tRPC server + Postgres (Drizzle), deployed on Vercel.
Expensive decisions: none now — no roles model in this feature; coach roles are deferred to Coach Brain (see `01-signup.md`)

## Backlog
1. As a visitor, I want to sign up with my email and a password, so that I get an account and land straight on the home page.
2. As a registered user, I want to sign in with my email and password and stay signed in when I close and reopen the browser, so that I can get back to my dashboard without re-entering my password. Requires: #1
3. As a signed-in user, I want to sign out, so that nobody else can use my account on a shared device. Requires: #2

## Notes
- Story 1 is the walking skeleton: the users table, session mechanism, and auth wall around the home page get built inside it.
- Staying signed in is not a separate story: #2 ships a persistent session cookie and server-side session expiry, with no "remember me" step.
- Redirecting signed-out visitors falls out of #1's gate: #1 sends them to sign-up (the only auth page that exists yet); once #2 lands, the gate sends them to sign-in, which links to sign-up.
- Clear error messages (duplicate email, wrong password) are part of #1 and #2.
- Deferred by decision: email verification and password reset.
