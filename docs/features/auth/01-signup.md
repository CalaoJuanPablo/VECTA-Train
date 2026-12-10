# 01 — Sign up and land on the home page

## Story
As a visitor, I want to sign up with my email and a password, so that I get an account and land straight on the home page.

## Acceptance criteria
- [ ] WHEN a visitor submits the sign-up form with an email and a password THE System SHALL create the account, sign the visitor in, and display the home page.
- [ ] IF the email is already registered THEN THE System SHALL reject the sign-up and display an error stating that the email is already in use.
- [ ] WHEN a visitor who is not signed in opens the home page THE System SHALL redirect them to the sign-up page (the only auth page that exists until story #2 adds sign-in).

## Plan
- Add three tables with the first generated migration; migrations stay out of boot/build per the invariant. Columns are snake_case in Postgres (camelCase fields in TypeScript, mapped by Drizzle):
  - `users` — the domain person (`id`, unique mutable `email`, timestamps); all future athlete data keys off `users.id`. Today every user is an athlete; a future coach role (athlete and/or coach) will be a `user_roles` join table added when Coach Brain lands — nothing may key off "user == athlete" in a way that blocks that.
  - `user_identities` — auth credentials, split from user data to ease a future Auth0 (or OAuth provider) migration: `user_id` FK, `provider` (`'password'` today), nullable `provider_user_id` (external stable id — Auth0 `sub` later; null for password), nullable Argon2id `password_hash`, unique `(provider, provider_user_id)`. Email lookup goes through `users.email`, never through the identity, so email changes don't touch auth.
  - `sessions` — DB-stored sessions: `user_id` FK (points at the user, not the identity), hashed opaque token, expiry; the cookie carries the token.
- Wire cookie support into the server: a cookie plugin, CORS with credentials, and a tRPC context that resolves the current user from the session cookie — the same guard the athlete-data endpoints will reuse (`protectedProcedure`).
- Add one sign-up procedure in an auth module: validate input, reject duplicate emails with a clear mapped error, create the user plus a `'password'` identity with the Argon2id hash, set the session cookie.
- Client: enable credentials on the tRPC link; add a sign-up page as a route in the React Router setup (the router is already in place, see `docs/features/client-router/00-backlog.md`); when a signed-out visitor opens the home path, redirect to sign-up via the router (the sign-in route and the switch of the gate's destination get added in story #2).
- Tests:
  - **E2E (Playwright)**: cover all three acceptance criteria end-to-end against the real client, server, and Postgres (signed-out `/` redirect to sign-up, sign-up happy path landing on home, duplicate email error display).
  - **Domain integration (Vitest)**: test the auth domain service (`signUp`, duplicate email rejection, session resolution) using in-memory fakes of its ports.
  - **Unit (Vitest)**: only for small, pure helpers if any warrant isolated verification.

## Out of scope
- Sign-in and persistent sessions for returning users (story #2), sign-out (story #3).
- Email verification and password reset (deferred by decision).
- Roles/coach support — no `user_roles` table yet; every user is an athlete today (see plan for the forward-compatible constraint).
- React Router adoption itself — completed in `docs/features/client-router/00-backlog.md`.
- Any Strava/athlete-data ingestion behind the wall — the home page stays as it is today.

## Suggestions (your call)
- The users / user_identities split above is the concrete "make future Auth0 migration easy" measure — schema-level only. A code-level provider abstraction is deliberately NOT built now; add it when a second provider actually exists.
- Revisit at story #2 if the sign-in form duplicates the sign-up form's structure — extract a shared form component then, not before.
