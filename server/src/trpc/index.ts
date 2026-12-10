import { initTRPC, TRPCError } from '@trpc/server';
import type { User } from '../modules/auth/domain/ports.ts';

export type Context = {
  user: User | null;
  setSessionCookie: (token: string) => void;
};

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({
    ctx: {
      user: ctx.user,
    },
  });
});
