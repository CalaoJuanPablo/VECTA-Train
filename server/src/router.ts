import type { AuthService } from './modules/auth/domain/ports.ts';
import { createAuthRouter } from './modules/auth/transport/router.ts';
import { publicProcedure, router } from './trpc/index.ts';

export const createAppRouter = (deps: { authService: AuthService }) =>
  router({
    health: publicProcedure.query(() => ({ ok: true })),
    auth: createAuthRouter(deps.authService),
  });

export type AppRouter = ReturnType<typeof createAppRouter>;
