# VECTA Train

VECTA Train is a running training-analytics web app. It ingests wearable running data from the Strava API, computes Banister TRIMP per activity, aggregates weekly training load, and presents it on a dashboard. Phase 1 focuses on deterministic analytics only (no AI coaching).

## Stack

- **Workspace**: pnpm monorepo (`client/`, `server/`)
- **Client**: Vite 8, React 19, React Router, TanStack Query 5, tRPC 11, plain CSS with design tokens
- **Server**: Fastify 5, tRPC 11, Drizzle ORM, PostgreSQL 18
- **Tooling**: TypeScript 7 (`strict`), Biome 2, dependency-cruiser, Vitest, Playwright

## Prerequisites

- **Node.js** `>= 26`
- **pnpm** `12.x`
- **Docker** (for local PostgreSQL 18)

## Local development

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Configure environment variables** _(optional — localhost defaults work out of the box)_

   ```bash
   cp client/.env.example client/.env
   cp server/.env.example server/.env
   ```

3. **Start PostgreSQL** _(runs on host port `5433`)_

   ```bash
   docker compose up -d
   ```

4. **Start the dev servers**

   ```bash
   pnpm dev
   ```

   - Client: `http://localhost:5173`
   - Server: `http://localhost:3001` (tRPC at `/trpc`)

## Useful commands

```bash
pnpm build        # client production build + server typecheck
pnpm typecheck    # TypeScript check across workspaces
pnpm lint         # Biome + dependency-cruiser + .ts import checks
pnpm format       # format with Biome
pnpm test         # run Vitest suites
pnpm test:e2e     # run Playwright E2E tests (run `pnpm exec playwright install` once first)
```

## Docs

- [ARCHITECTURE.md](ARCHITECTURE.md) — codebase layout, runtime shape, and enforced boundaries
- [AGENTS.md](AGENTS.md) — conventions, commands, and deployment notes
