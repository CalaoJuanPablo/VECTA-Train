# Auth — Backlog

## Context
Email + password authentication for VECTA Train: visitors create an account, verify their email, sign in, stay signed in, sign out, and reset a forgotten password, gating access to the home page (today a placeholder; it becomes the dashboard).
Stack: existing — Vite/React SPA + Fastify/tRPC server + Postgres (Drizzle), deployed on Vercel (plus an email delivery provider introduced when email verification lands).
Expensive decisions: none now — no roles model in this feature; coach roles are deferred to Coach Brain (see `01-signup.md`).

## Backlog
1. As a visitor, I want to sign up with my email and a password, so that I get an account and land straight on the home page.
2. As a registered user, I want to sign in with my email and password and stay signed in for up to 30 days when I close and reopen the browser, so that I can get back to my dashboard without re-entering my password. Requires: #1
3. As a signed-in user, I want to sign out, so that nobody else can use my account on a shared device. Requires: #2
4. As a newly signed-up user, I want to verify my email with a 6-digit code sent to my inbox before reaching the dashboard, so that my account is confirmed as mine. Requires: #1
5. As a registered user, I want to reset my forgotten password via email, so that I can regain access to my account. Requires: #2

## Notes
- Story 1 is the walking skeleton: the users table, session mechanism, and auth wall around the home page get built inside it.
- Staying signed in is not a separate story: #2 ships a persistent session cookie and server-side session expiry (30 days max), with no "remember me" step.
- Redirecting signed-out visitors falls out of #1's gate: #1 sends them to sign-up (the only auth page that exists yet); once #2 lands, the gate sends them to sign-in, which links to sign-up.
- Clear error messages (duplicate email, wrong password) are part of #1 and #2.
- #4 introduces email delivery and updates the post-signup flow to stop at the email verification page (6-digit code, with resend) before reaching the dashboard.
- #5 reuses email delivery for password reset.
