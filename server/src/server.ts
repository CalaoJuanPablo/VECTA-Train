import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import {
  type CreateFastifyContextOptions,
  type FastifyTRPCPluginOptions,
  fastifyTRPCPlugin,
} from '@trpc/server/adapters/fastify';
import fastify from 'fastify';
import { createDb } from './db/index.ts';
import { createAuthRepository } from './modules/auth/data/auth-repository.ts';
import { createArgon2PasswordHasher } from './modules/auth/data/password-hasher.ts';
import { createAuthService } from './modules/auth/domain/auth-service.ts';
import { SESSION_COOKIE_NAME, setSessionCookie } from './plugins/session-cookie.ts';
import { type AppRouter, createAppRouter } from './router.ts';
import type { Context } from './trpc/index.ts';

// Load `.env` if present (Node 24 native loader, no extra dependency).
// Already-exported environment variables always win.
try {
  process.loadEnvFile();
} catch {
  // no .env file — the environment is supplied externally
}

const DEFAULT_PORT = 3001;
const DEFAULT_HOST = '0.0.0.0';
const CORS_ORIGINS = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());
const SIGNUP_ENABLED = process.env.SIGNUP_ENABLED !== 'false';
const SIGNUP_ALLOWED_EMAILS = (process.env.SIGNUP_ALLOWED_EMAILS ?? '')
  .split(',')
  .map((email) => email.trim())
  .filter(Boolean);

const { db } = createDb();
const authService = createAuthService({
  repository: createAuthRepository(db),
  passwordHasher: createArgon2PasswordHasher(),
  signUpEnabled: SIGNUP_ENABLED,
  signUpAllowedEmails: SIGNUP_ALLOWED_EMAILS,
});
const appRouter = createAppRouter({ authService });

const server = fastify({
  routerOptions: {
    maxParamLength: 5000,
  },
});

await server.register(fastifyCors, {
  origin: CORS_ORIGINS,
  credentials: true,
});

await server.register(fastifyCookie);

server.register(fastifyTRPCPlugin, {
  prefix: '/trpc',
  trpcOptions: {
    router: appRouter,
    createContext: async ({ req, res }: CreateFastifyContextOptions): Promise<Context> => {
      const token = req.cookies[SESSION_COOKIE_NAME];
      const user = await authService.getSessionUser(token);
      return {
        user,
        setSessionCookie: (sessionToken: string) => setSessionCookie(res, sessionToken),
      };
    },
    onError({ path, error }) {
      console.error(`Error in tRPC handler on path '${path}':`, error);
    },
  } satisfies FastifyTRPCPluginOptions<AppRouter>['trpcOptions'],
});

(async () => {
  try {
    await server.listen({
      port: process.env.PORT ? parseInt(process.env.PORT, 10) : DEFAULT_PORT,
      host: process.env.HOST || DEFAULT_HOST,
    });

    const address = server.server.address();

    if (typeof address === 'string') {
      console.log(`Server listening on ${address}`);
    } else {
      console.log(`Server listening on ${address?.address}:${address?.port}`);
    }
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
})();
