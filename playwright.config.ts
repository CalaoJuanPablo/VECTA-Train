import { randomUUID } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

const E2E_CLIENT_PORT = 5174;
const E2E_SERVER_PORT = 3002;
const E2E_CLIENT_URL = `http://localhost:${E2E_CLIENT_PORT}`;
const E2E_SERVER_URL = `http://localhost:${E2E_SERVER_PORT}`;
const SIGNUP_ENABLED = process.env.SIGNUP_ENABLED ?? 'true';
const IS_SIGNUP_CLOSED = SIGNUP_ENABLED === 'false';
const E2E_ALLOWED_EMAIL =
  process.env.E2E_ALLOWED_EMAIL ??
  process.env.SIGNUP_ALLOWED_EMAILS ??
  `allowed-${randomUUID()}@example.com`;

if (IS_SIGNUP_CLOSED) {
  process.env.E2E_ALLOWED_EMAIL = E2E_ALLOWED_EMAIL;
}

/**
 * E2E tests for the full stack on dedicated ports (:5174 client, :3002 server)
 * backed by the dedicated `postgres-test` container (:5434 / `vecta_test`),
 * so E2E runs never collide with `pnpm dev` or touch the dev database.
 *
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'html',

  use: {
    baseURL: E2E_CLIENT_URL,
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      ...(IS_SIGNUP_CLOSED
        ? { testMatch: /signup-closed\.spec\.ts/ }
        : { testIgnore: /signup-closed\.spec\.ts/ }),
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: [
    {
      command: 'pnpm --filter server dev',
      url: `${E2E_SERVER_URL}/trpc/health`,
      env: {
        PORT: String(E2E_SERVER_PORT),
        CORS_ORIGINS: E2E_CLIENT_URL,
        DATABASE_URL:
          process.env.TEST_DATABASE_URL ?? 'postgresql://vecta:vecta@localhost:5434/vecta_test',
        SIGNUP_ENABLED,
        SIGNUP_ALLOWED_EMAILS: IS_SIGNUP_CLOSED ? E2E_ALLOWED_EMAIL : '',
      },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: `pnpm --filter client dev --port ${E2E_CLIENT_PORT} --strictPort --bypass-lock`,
      url: E2E_CLIENT_URL,
      env: {
        VITE_TRPC_URL: `${E2E_SERVER_URL}/trpc`,
      },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
