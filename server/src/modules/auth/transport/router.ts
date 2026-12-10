import { z } from 'zod';
import { publicProcedure, router } from '../../../trpc/index.ts';
import type { AuthService, User } from '../domain/ports.ts';

const signUpInputSchema = z.object({
  email: z.string().trim().pipe(z.email('Enter a valid email address.')),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

const toUserDto = (user: User) => ({
  id: user.id,
  email: user.email,
});

export const createAuthRouter = (authService: AuthService) =>
  router({
    me: publicProcedure.query(({ ctx }) => (ctx.user ? toUserDto(ctx.user) : null)),

    signUp: publicProcedure.input(signUpInputSchema).mutation(async ({ input, ctx }) => {
      const { user, sessionToken } = await authService.signUp(input);
      ctx.setSessionCookie(sessionToken);
      return { user: toUserDto(user) };
    }),
  });
