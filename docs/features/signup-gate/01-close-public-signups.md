# 01 — Close public sign-ups

## Story
As the app owner, I want to close public sign-ups and show visitors an error when they try to register, so that nobody can create an account before launch.

## Acceptance criteria
- [x] WHILE public sign-ups are closed WHEN a visitor submits the sign-up form THE System SHALL reject the request without creating an account and display an error stating that sign-ups are currently closed.
- [x] WHILE public sign-ups are open WHEN a visitor submits the sign-up form with a new email and valid password THE System SHALL create the account, sign the visitor in, and display the home page.

## Plan
- Add a sign-up availability check and domain error in the auth domain service so closed sign-ups fail before checking existing accounts, hashing passwords, or writing to the database.
- Map the closed sign-up domain error to a forbidden error response in the auth transport layer; rely on the existing sign-up form error display on the client with no UI changes.
- Read the sign-up toggle from server environment configuration (defaulting to open when unset), pass it into the auth service at startup, and document it in the server environment template.
- Verify closed sign-up rejection with domain integration tests (in-memory fakes) and an E2E test against a closed-signup server.
- Do not add a new test for AC 2 — update the existing auth sign-up E2E setup to explicitly run with sign-ups open so it continues to cover AC 2.

## Out of scope
- Email allowlist while sign-ups are closed (story #2).
- A dedicated "coming soon" or disabled UI state on the sign-up page.
- Invite codes, waitlists, or an admin UI to toggle sign-ups at runtime.
- Blocking existing signed-in sessions.
