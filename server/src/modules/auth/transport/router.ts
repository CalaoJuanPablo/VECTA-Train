import { publicProcedure, router } from '../../../trpc/index.ts';
import type { AuthService, User } from '../domain/ports.ts';

const toUserDto = (user: User) => ({
  id: user.id,
  email: user.email,
});

export const createAuthRouter = (_authService: AuthService) =>
  router({
    me: publicProcedure.query(({ ctx }) => (ctx.user ? toUserDto(ctx.user) : null)),
  });
