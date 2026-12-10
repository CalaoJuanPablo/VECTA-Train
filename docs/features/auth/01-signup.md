# 01 — Sign up and land on the home page

## Story
As a visitor, I want to sign up with my email and a password, so that I get an account and land straight on the home page.

## Acceptance criteria
- [ ] WHEN a visitor submits the sign-up form with an email and a password THE System SHALL create the account, sign the visitor in, and display the home page.
- [ ] IF the submitted email is already registered THEN THE System SHALL reject the sign-up and display an error stating that the email is already in use.
- [ ] WHEN a signed-out visitor opens the home page THE System SHALL redirect the visitor to the sign-up page.

## Plan
- Define the initial relational schema and migration for users, password credentials, and database-backed sessions (migrations stay out of boot and build).
- Build the auth vertical slice following hexagonal boundaries: declare both driving (use-case) and driven (persistence, password hashing) ports in the domain layer, implement persistence and Argon2id hashing in data, and expose sign-up, current-session, and authenticated-procedure guards in transport.
- Wire cookie handling and credentialed CORS into the server so session tokens travel in an `httpOnly` cookie and resolve the current user in request context.
- Enable credentialed requests on the client, add the sign-up route and form styled with the design system, and gate the home route to redirect signed-out visitors to sign-up.
- Verify all three acceptance criteria with Playwright E2E tests running against a dedicated test database on the local Postgres instance (isolated from dev data), plus domain integration tests using in-memory fakes of the domain ports.

## Out of scope
- Sign-in and 30-day persistent sessions (story #2), sign-out (story #3), email verification (story #4), and password reset (story #5).
- Roles or coach permissions (deferred to Coach Brain).
- Password strength meters, confirm-password fields, or rate limiting.
- Any Strava or athlete data on the home page.

## Suggestions (your call)
- Keeping user profile data separate from auth credentials at the schema level makes a future OAuth/Auth0 migration easier without adding any code-level provider abstraction now.
