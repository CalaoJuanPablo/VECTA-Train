# Sign-Up Gate — Backlog

## Context
Pre-launch sign-up gate for VECTA Train: lets the app owner block public account creation in production until launch while still allowing specific pre-approved emails to register.
Stack: existing — Vite/React SPA + Fastify/tRPC server + Postgres (Drizzle), deployed on Vercel.
Expensive decisions: none

## Backlog
1. As the app owner, I want to close public sign-ups and show visitors an error when they try to register, so that nobody can create an account before launch.
2. As the app owner, I want to allow specific email addresses to sign up while public sign-ups are closed, so that I and chosen testers can still create accounts in production. Requires: #1
