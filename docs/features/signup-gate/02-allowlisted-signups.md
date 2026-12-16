# 02 — Allowlisted sign-ups while closed

## Story
As the app owner, I want to allow specific email addresses to sign up while public sign-ups are closed, so that I and chosen testers can still create accounts in production.

## Acceptance criteria
- [ ] WHILE public sign-ups are closed WHEN a visitor submits the sign-up form with an allowlisted email (regardless of letter casing or surrounding whitespace) and a valid password THE System SHALL create the account, sign the visitor in, and display the home page.
- [ ] WHILE public sign-ups are closed WHEN a visitor submits the sign-up form with an email that is not on the allowlist THE System SHALL reject the request without creating an account and display an error stating that sign-ups are currently closed.

## Plan
- Extend the auth domain service's sign-up gate to accept an optional list of allowed emails (normalized for case and whitespace) so allowlisted emails pass even when public sign-ups are closed.
- Keep existing duplicate-email rejection, password hashing, and session creation unchanged once an allowlisted email passes the gate.
- Read the comma-separated email allowlist from server environment configuration (defaulting to empty when unset), pass it into the auth service at startup, and document it in the server environment template.
- Verify allowlisted (including case/whitespace variations) and non-allowlisted behavior when closed using domain integration tests with in-memory fakes.
- Reuse the single-server closed sign-up E2E setup by passing a configured allowlisted email so the closed E2E spec verifies both allowlisted sign-up success and non-allowlisted rejection.

## Out of scope
- Domain wildcards (e.g. allowing everyone at a domain) or invite codes.
- Storing or managing the allowlist in the database or an admin UI.
- Any UI changes on the sign-up page.
